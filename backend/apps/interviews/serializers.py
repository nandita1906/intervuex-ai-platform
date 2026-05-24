"""
Interview Serializers - Session, question, answer, scoring.
"""

from rest_framework import serializers
from .models import (
    InterviewSession,
    Question,
    Answer,
    SpeechMetrics,
    VisionMetrics,
    FinalScore,
    ImprovementPlan,
)


class SpeechMetricsSerializer(serializers.ModelSerializer):
    class Meta:
        model = SpeechMetrics
        fields = "__all__"
        read_only_fields = ["id", "created_at"]


class VisionMetricsSerializer(serializers.ModelSerializer):
    class Meta:
        model = VisionMetrics
        fields = "__all__"
        read_only_fields = ["id", "created_at"]


class AnswerSerializer(serializers.ModelSerializer):
    speech_metrics = SpeechMetricsSerializer(read_only=True)

    class Meta:
        model = Answer
        fields = "__all__"
        read_only_fields = [
            "id", "technical_score", "communication_score",
            "confidence_score", "behavioral_score", "relevance_score",
            "star_analysis", "ai_feedback", "key_topics_covered",
            "improvement_tips", "created_at",
        ]


class QuestionSerializer(serializers.ModelSerializer):
    answer = AnswerSerializer(read_only=True)
    followups = serializers.SerializerMethodField()

    class Meta:
        model = Question
        fields = "__all__"
        read_only_fields = ["id", "created_at"]

    def get_followups(self, obj) -> list:
        """Get follow-up questions."""
        followups = obj.followups.all()
        return QuestionSerializer(followups, many=True).data


class FinalScoreSerializer(serializers.ModelSerializer):
    class Meta:
        model = FinalScore
        fields = "__all__"
        read_only_fields = ["id", "created_at"]


class ImprovementPlanSerializer(serializers.ModelSerializer):
    class Meta:
        model = ImprovementPlan
        fields = "__all__"
        read_only_fields = ["id", "created_at"]


class InterviewSessionListSerializer(serializers.ModelSerializer):
    """Lightweight serializer for list views."""
    template_name = serializers.CharField(
        source="template.name", read_only=True, default=""
    )
    final_score_value = serializers.FloatField(
        source="final_score.overall_score", read_only=True, default=None
    )

    class Meta:
        model = InterviewSession
        fields = [
            "id", "status", "role", "template_name", "scheduled_at",
            "started_at", "ended_at", "duration_minutes",
            "overall_difficulty", "final_score_value", "created_at",
        ]
        read_only_fields = ["id", "created_at"]


class InterviewSessionDetailSerializer(serializers.ModelSerializer):
    """Full serializer with nested questions, answers, scores."""
    questions = QuestionSerializer(many=True, read_only=True)
    final_score = FinalScoreSerializer(read_only=True)
    vision_metrics = VisionMetricsSerializer(many=True, read_only=True)
    improvement_plans = ImprovementPlanSerializer(many=True, read_only=True)

    class Meta:
        model = InterviewSession
        fields = "__all__"
        read_only_fields = ["id", "user", "created_at", "updated_at"]


class CreateInterviewSerializer(serializers.Serializer):
    """Serializer for creating a new interview session."""
    template_id = serializers.UUIDField(required=True)
    role = serializers.CharField(max_length=100, required=True)
    scheduled_at = serializers.DateTimeField(required=False)
    duration_minutes = serializers.IntegerField(default=30, min_value=10, max_value=90)


class SubmitAnswerSerializer(serializers.Serializer):
    """Serializer for submitting an answer during interview."""
    question_id = serializers.UUIDField(required=True)
    text = serializers.CharField(required=True)
    audio_url = serializers.FileField(required=False)
    duration_seconds = serializers.FloatField(default=0)
