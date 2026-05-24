"""
Interview Views - CRUD, interview flow, answer submission.
"""

import requests
from django.conf import settings
from django.utils import timezone
from rest_framework import status, generics, permissions
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import (
    InterviewSession,
    Question,
    Answer,
    FinalScore,
    ImprovementPlan,
)
from .serializers import (
    InterviewSessionListSerializer,
    InterviewSessionDetailSerializer,
    CreateInterviewSerializer,
    SubmitAnswerSerializer,
    FinalScoreSerializer,
)
from .tasks import evaluate_answer_task, compute_final_score_task


class InterviewListView(generics.ListAPIView):
    """List all interviews for the authenticated user."""

    serializer_class = InterviewSessionListSerializer

    def get_queryset(self):
        return InterviewSession.objects.filter(
            user=self.request.user
        ).select_related("template", "final_score")


class InterviewDetailView(generics.RetrieveAPIView):
    """Get detailed interview with questions, answers, scores."""

    serializer_class = InterviewSessionDetailSerializer

    def get_queryset(self):
        return InterviewSession.objects.filter(
            user=self.request.user
        ).prefetch_related(
            "questions__answer__speech_metrics",
            "vision_metrics",
            "improvement_plans",
        )


class CreateInterviewView(APIView):
    """Create a new interview session."""

    def post(self, request):
        serializer = CreateInterviewSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        user = request.user
        if not user.can_take_interview:
            return Response(
                {"error": "No interviews remaining. Upgrade to Pro plan."},
                status=status.HTTP_403_FORBIDDEN,
            )

        session = InterviewSession.objects.create(
            user=user,
            template_id=serializer.validated_data["template_id"],
            role=serializer.validated_data["role"],
            scheduled_at=serializer.validated_data.get("scheduled_at"),
            duration_minutes=serializer.validated_data["duration_minutes"],
        )

        # Deduct interview count for free users
        if not user.is_pro:
            user.interviews_remaining -= 1
            user.save(update_fields=["interviews_remaining"])

        return Response(
            InterviewSessionDetailSerializer(session).data,
            status=status.HTTP_201_CREATED,
        )


class StartInterviewView(APIView):
    """Start an interview session and generate first question."""

    def post(self, request, session_id):
        try:
            session = InterviewSession.objects.get(
                id=session_id, user=request.user
            )
        except InterviewSession.DoesNotExist:
            return Response(
                {"error": "Interview not found."},
                status=status.HTTP_404_NOT_FOUND,
            )

        if session.status != InterviewSession.Status.SCHEDULED:
            return Response(
                {"error": "Interview already started or completed."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        session.status = InterviewSession.Status.IN_PROGRESS
        session.started_at = timezone.now()
        session.save(update_fields=["status", "started_at"])

        # Generate first question via AI service
        try:
            ai_response = requests.post(
                f"{settings.AI_SERVICE_URL}/generate-question",
                json={
                    "session_id": str(session.id),
                    "template_name": session.template.name if session.template else "general",
                    "role": session.role,
                    "difficulty": session.overall_difficulty,
                    "question_number": 1,
                    "previous_questions": [],
                    "user_skills": request.user.skills,
                },
                headers={"X-API-Key": settings.AI_SERVICE_API_KEY},
                timeout=30,
            )
            ai_data = ai_response.json()
        except requests.RequestException:
            ai_data = {
                "question": "Tell me about yourself and your experience.",
                "category": "behavioral",
                "difficulty": 0.3,
                "expected_topics": ["experience", "background", "motivation"],
            }

        question = Question.objects.create(
            session=session,
            text=ai_data.get("question", "Tell me about yourself."),
            category=ai_data.get("category", "behavioral"),
            difficulty=ai_data.get("difficulty", 0.3),
            order=1,
            expected_topics=ai_data.get("expected_topics", []),
        )

        return Response({
            "session": InterviewSessionDetailSerializer(session).data,
            "current_question": {
                "id": str(question.id),
                "text": question.text,
                "category": question.category,
                "order": question.order,
            },
        })


class SubmitAnswerView(APIView):
    """Submit answer and get next question."""

    def post(self, request, session_id):
        serializer = SubmitAnswerSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        try:
            session = InterviewSession.objects.get(
                id=session_id,
                user=request.user,
                status=InterviewSession.Status.IN_PROGRESS,
            )
        except InterviewSession.DoesNotExist:
            return Response(
                {"error": "Active interview not found."},
                status=status.HTTP_404_NOT_FOUND,
            )

        question = Question.objects.get(
            id=serializer.validated_data["question_id"],
            session=session,
        )

        # Create answer record
        answer = Answer.objects.create(
            question=question,
            session=session,
            text=serializer.validated_data["text"],
            duration_seconds=serializer.validated_data.get("duration_seconds", 0),
        )

        if "audio_url" in serializer.validated_data:
            answer.audio_url = serializer.validated_data["audio_url"]
            answer.save(update_fields=["audio_url"])

        # Trigger async evaluation
        evaluate_answer_task.delay(str(answer.id))

        # Generate next question
        previous_questions = list(
            session.questions.values_list("text", flat=True)
        )
        previous_answers = list(
            session.answers.values_list("text", flat=True)
        )

        current_count = session.questions.count()
        max_questions = session.duration_minutes // 3  # ~3 min per question

        if current_count >= max_questions:
            # End interview
            session.status = InterviewSession.Status.COMPLETED
            session.ended_at = timezone.now()
            session.save(update_fields=["status", "ended_at"])

            # Trigger final score computation
            compute_final_score_task.delay(str(session.id))

            return Response({
                "message": "Interview completed!",
                "is_complete": True,
                "session_id": str(session.id),
            })

        # Generate next question via AI
        try:
            ai_response = requests.post(
                f"{settings.AI_SERVICE_URL}/generate-question",
                json={
                    "session_id": str(session.id),
                    "template_name": session.template.name if session.template else "general",
                    "role": session.role,
                    "difficulty": session.overall_difficulty,
                    "question_number": current_count + 1,
                    "previous_questions": previous_questions,
                    "previous_answers": previous_answers,
                    "last_answer": serializer.validated_data["text"],
                    "user_skills": request.user.skills,
                },
                headers={"X-API-Key": settings.AI_SERVICE_API_KEY},
                timeout=30,
            )
            ai_data = ai_response.json()
        except requests.RequestException:
            ai_data = {
                "question": "Can you elaborate on your approach?",
                "category": "technical",
                "difficulty": 0.5,
                "expected_topics": [],
            }

        next_question = Question.objects.create(
            session=session,
            text=ai_data.get("question"),
            category=ai_data.get("category", "technical"),
            difficulty=ai_data.get("difficulty", 0.5),
            order=current_count + 1,
            is_followup=ai_data.get("is_followup", False),
            parent_question=question if ai_data.get("is_followup") else None,
            expected_topics=ai_data.get("expected_topics", []),
        )

        return Response({
            "is_complete": False,
            "answer_id": str(answer.id),
            "next_question": {
                "id": str(next_question.id),
                "text": next_question.text,
                "category": next_question.category,
                "order": next_question.order,
            },
        })


class EndInterviewView(APIView):
    """Manually end an interview session."""

    def post(self, request, session_id):
        try:
            session = InterviewSession.objects.get(
                id=session_id,
                user=request.user,
                status=InterviewSession.Status.IN_PROGRESS,
            )
        except InterviewSession.DoesNotExist:
            return Response(
                {"error": "Active interview not found."},
                status=status.HTTP_404_NOT_FOUND,
            )

        session.status = InterviewSession.Status.COMPLETED
        session.ended_at = timezone.now()
        session.save(update_fields=["status", "ended_at"])

        compute_final_score_task.delay(str(session.id))

        return Response({
            "message": "Interview ended successfully.",
            "session_id": str(session.id),
        })


class InterviewScoreView(generics.RetrieveAPIView):
    """Get final score for an interview."""

    serializer_class = FinalScoreSerializer

    def get_object(self):
        return FinalScore.objects.get(
            session_id=self.kwargs["session_id"],
            session__user=self.request.user,
        )
