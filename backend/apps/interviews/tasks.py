"""
Interview Celery Tasks - Background processing for evaluation and scoring.
"""

import requests
from celery import shared_task
from django.conf import settings


@shared_task(bind=True, max_retries=3)
def evaluate_answer_task(self, answer_id: str) -> dict:
    """Evaluate an answer using the AI service."""
    from .models import Answer, SpeechMetrics

    try:
        answer = Answer.objects.select_related("question").get(id=answer_id)

        # Call AI evaluation endpoint
        try:
            response = requests.post(
                f"{settings.AI_SERVICE_URL}/evaluate-answer",
                json={
                    "answer_text": answer.text,
                    "question_text": answer.question.text,
                    "category": answer.question.category,
                    "expected_topics": answer.question.expected_topics,
                    "duration_seconds": answer.duration_seconds,
                },
                headers={"X-API-Key": settings.AI_SERVICE_API_KEY},
                timeout=60,
            )
            eval_data = response.json()
        except requests.RequestException:
            eval_data = _default_evaluation()

        # Update answer scores
        answer.technical_score = eval_data.get("technical_score", 50)
        answer.communication_score = eval_data.get("communication_score", 50)
        answer.confidence_score = eval_data.get("confidence_score", 50)
        answer.behavioral_score = eval_data.get("behavioral_score", 50)
        answer.relevance_score = eval_data.get("relevance_score", 50)
        answer.star_analysis = eval_data.get("star_analysis", {})
        answer.ai_feedback = eval_data.get("feedback", "")
        answer.key_topics_covered = eval_data.get("topics_covered", [])
        answer.improvement_tips = eval_data.get("improvement_tips", [])
        answer.save()

        # Create speech metrics
        speech = eval_data.get("speech_metrics", {})
        SpeechMetrics.objects.create(
            answer=answer,
            words_per_minute=speech.get("wpm", 0),
            filler_word_count=speech.get("filler_count", 0),
            filler_words_detail=speech.get("filler_detail", {}),
            vocabulary_richness=speech.get("vocabulary_richness", 0),
            sentiment_polarity=speech.get("sentiment_polarity", 0),
            sentiment_label=speech.get("sentiment_label", "neutral"),
            grammar_issues=speech.get("grammar_issues", []),
            grammar_score=speech.get("grammar_score", 0),
            clarity_score=speech.get("clarity_score", 0),
        )

        return {"status": "success", "answer_id": answer_id}

    except Exception as exc:
        self.retry(exc=exc, countdown=30)


@shared_task(bind=True, max_retries=3)
def compute_final_score_task(self, session_id: str) -> dict:
    """Compute the final weighted score for a completed interview."""
    from .models import InterviewSession, FinalScore, ImprovementPlan

    try:
        session = InterviewSession.objects.prefetch_related("answers").get(
            id=session_id
        )
        answers = session.answers.all()

        if not answers.exists():
            return {"status": "no_answers", "session_id": session_id}

        # Average scores across all answers
        avg_technical = _avg(answers, "technical_score")
        avg_communication = _avg(answers, "communication_score")
        avg_confidence = _avg(answers, "confidence_score")
        avg_behavioral = _avg(answers, "behavioral_score")

        # Create or update final score
        final_score, _ = FinalScore.objects.update_or_create(
            session=session,
            defaults={
                "technical_score": avg_technical,
                "communication_score": avg_communication,
                "confidence_score": avg_confidence,
                "behavioral_score": avg_behavioral,
            },
        )
        final_score.compute_overall()

        # Determine strengths and weaknesses
        scores = {
            "Technical": avg_technical,
            "Communication": avg_communication,
            "Confidence": avg_confidence,
            "Behavioral": avg_behavioral,
        }
        sorted_scores = sorted(scores.items(), key=lambda x: x[1], reverse=True)
        final_score.strengths = [s[0] for s in sorted_scores[:2]]
        final_score.weaknesses = [s[0] for s in sorted_scores[2:]]

        # Generate feedback via AI
        try:
            response = requests.post(
                f"{settings.AI_SERVICE_URL}/generate-feedback",
                json={
                    "session_id": session_id,
                    "scores": scores,
                    "overall_score": final_score.overall_score,
                    "answers": list(answers.values("text", "ai_feedback")),
                },
                headers={"X-API-Key": settings.AI_SERVICE_API_KEY},
                timeout=60,
            )
            feedback_data = response.json()
            final_score.summary = feedback_data.get("summary", "")

            # Create improvement plan
            ImprovementPlan.objects.create(
                user=session.user,
                session=session,
                focus_areas=feedback_data.get("focus_areas", []),
                short_term_goals=feedback_data.get("short_term_goals", []),
                long_term_goals=feedback_data.get("long_term_goals", []),
                recommended_resources=feedback_data.get("resources", []),
                practice_questions=feedback_data.get("practice_questions", []),
                ai_notes=feedback_data.get("notes", ""),
            )
        except requests.RequestException:
            final_score.summary = "Score computed successfully."

        final_score.save()
        return {"status": "success", "score": final_score.overall_score}

    except Exception as exc:
        self.retry(exc=exc, countdown=30)


@shared_task(bind=True, max_retries=2)
def parse_resume_task(self, user_id: str) -> dict:
    """Parse uploaded resume and extract skills."""
    from apps.users.models import User
    import PyPDF2
    import io

    try:
        user = User.objects.get(id=user_id)
        if not user.resume_url:
            return {"status": "no_resume"}

        # Extract text from PDF
        with user.resume_url.open("rb") as f:
            reader = PyPDF2.PdfReader(f)
            text = ""
            for page in reader.pages:
                text += page.extract_text() or ""

        # Send to AI for skill extraction
        try:
            response = requests.post(
                f"{settings.AI_SERVICE_URL}/parse-resume",
                json={"resume_text": text},
                headers={"X-API-Key": settings.AI_SERVICE_API_KEY},
                timeout=30,
            )
            data = response.json()
            user.skills = data.get("skills", [])
        except requests.RequestException:
            # Basic keyword extraction fallback
            common_skills = [
                "python", "javascript", "react", "django", "sql", "java",
                "c++", "machine learning", "aws", "docker", "kubernetes",
                "typescript", "node.js", "git", "agile",
            ]
            user.skills = [s for s in common_skills if s.lower() in text.lower()]

        user.save(update_fields=["skills"])
        return {"status": "success", "skills": user.skills}

    except Exception as exc:
        self.retry(exc=exc, countdown=30)


def _avg(queryset, field: str) -> float:
    """Compute average of a field across a queryset."""
    from django.db.models import Avg
    result = queryset.aggregate(avg=Avg(field))
    return round(result["avg"] or 0, 2)


def _default_evaluation() -> dict:
    """Return default evaluation when AI service is unavailable."""
    return {
        "technical_score": 50,
        "communication_score": 50,
        "confidence_score": 50,
        "behavioral_score": 50,
        "relevance_score": 50,
        "star_analysis": {"situation": False, "task": False, "action": False, "result": False},
        "feedback": "Evaluation pending.",
        "topics_covered": [],
        "improvement_tips": ["Practice more structured responses."],
        "speech_metrics": {},
    }
