"""
Analytics Views - Dashboard data, performance history, comparisons.
"""

from django.db.models import Avg, Count, F
from rest_framework import permissions
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.interviews.models import (
    InterviewSession,
    FinalScore,
    Answer,
    SpeechMetrics,
    VisionMetrics,
)


class DashboardView(APIView):
    """Main analytics dashboard data."""

    def get(self, request):
        user = request.user
        sessions = InterviewSession.objects.filter(
            user=user, status=InterviewSession.Status.COMPLETED
        )

        total_interviews = sessions.count()
        if total_interviews == 0:
            return Response({
                "total_interviews": 0,
                "average_score": 0,
                "best_score": 0,
                "recent_trend": [],
                "category_averages": {},
                "improvement_rate": 0,
            })

        scores = FinalScore.objects.filter(session__in=sessions)
        avg_scores = scores.aggregate(
            avg_overall=Avg("overall_score"),
            avg_technical=Avg("technical_score"),
            avg_communication=Avg("communication_score"),
            avg_confidence=Avg("confidence_score"),
            avg_behavioral=Avg("behavioral_score"),
        )

        # Recent trend (last 10 interviews)
        recent_scores = (
            scores.order_by("-created_at")[:10]
            .values("overall_score", "created_at", "grade")
        )

        # Best score
        best = scores.order_by("-overall_score").first()

        # Improvement rate
        if total_interviews >= 2:
            first_score = scores.order_by("created_at").first()
            last_score = scores.order_by("-created_at").first()
            improvement = (
                (last_score.overall_score - first_score.overall_score)
                / max(first_score.overall_score, 1)
                * 100
            )
        else:
            improvement = 0

        return Response({
            "total_interviews": total_interviews,
            "average_score": round(avg_scores["avg_overall"] or 0, 1),
            "best_score": best.overall_score if best else 0,
            "best_grade": best.grade if best else "N/A",
            "category_averages": {
                "technical": round(avg_scores["avg_technical"] or 0, 1),
                "communication": round(avg_scores["avg_communication"] or 0, 1),
                "confidence": round(avg_scores["avg_confidence"] or 0, 1),
                "behavioral": round(avg_scores["avg_behavioral"] or 0, 1),
            },
            "recent_trend": list(recent_scores),
            "improvement_rate": round(improvement, 1),
            "interviews_remaining": user.interviews_remaining,
            "plan": user.plan,
        })


class PerformanceHistoryView(APIView):
    """Performance data over time for charts."""

    def get(self, request):
        user = request.user
        scores = (
            FinalScore.objects.filter(
                session__user=user,
                session__status=InterviewSession.Status.COMPLETED,
            )
            .order_by("created_at")
            .values(
                "overall_score", "technical_score", "communication_score",
                "confidence_score", "behavioral_score", "grade", "created_at",
                role=F("session__role"),
            )
        )

        return Response({"history": list(scores)})


class WeakAreasView(APIView):
    """Identify weak areas across all interviews."""

    def get(self, request):
        user = request.user
        answers = Answer.objects.filter(
            session__user=user,
            session__status=InterviewSession.Status.COMPLETED,
        )

        # Aggregate by question category
        category_performance = (
            answers.values("question__category")
            .annotate(
                avg_technical=Avg("technical_score"),
                avg_relevance=Avg("relevance_score"),
                count=Count("id"),
            )
            .order_by("avg_technical")
        )

        # Speech analysis averages
        speech_avg = SpeechMetrics.objects.filter(
            answer__session__user=user
        ).aggregate(
            avg_wpm=Avg("words_per_minute"),
            avg_filler=Avg("filler_word_count"),
            avg_vocab=Avg("vocabulary_richness"),
            avg_grammar=Avg("grammar_score"),
            avg_clarity=Avg("clarity_score"),
        )

        # Vision analysis averages
        vision_avg = VisionMetrics.objects.filter(
            session__user=user
        ).aggregate(
            avg_eye_contact=Avg("eye_contact_percentage"),
            avg_posture=Avg("posture_stability_score"),
            avg_confidence=Avg("overall_confidence"),
        )

        return Response({
            "category_performance": list(category_performance),
            "speech_averages": speech_avg,
            "vision_averages": vision_avg,
        })


class CompareSessionsView(APIView):
    """Compare two interview sessions side by side."""

    def get(self, request):
        session_ids = request.query_params.getlist("sessions")
        if len(session_ids) != 2:
            return Response(
                {"error": "Provide exactly 2 session IDs."},
                status=400,
            )

        scores = FinalScore.objects.filter(
            session_id__in=session_ids,
            session__user=request.user,
        ).values(
            "session_id", "overall_score", "technical_score",
            "communication_score", "confidence_score",
            "behavioral_score", "grade",
        )

        return Response({"comparison": list(scores)})
