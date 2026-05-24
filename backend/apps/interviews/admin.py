from django.contrib import admin
from .models import (
    InterviewSession, Question, Answer,
    SpeechMetrics, VisionMetrics, FinalScore, ImprovementPlan,
)


class QuestionInline(admin.TabularInline):
    model = Question
    extra = 0
    readonly_fields = ["id", "created_at"]


class AnswerInline(admin.TabularInline):
    model = Answer
    extra = 0
    readonly_fields = ["id", "created_at"]


@admin.register(InterviewSession)
class InterviewSessionAdmin(admin.ModelAdmin):
    list_display = ["id", "user", "status", "role", "created_at"]
    list_filter = ["status", "role"]
    search_fields = ["user__email", "role"]
    inlines = [QuestionInline, AnswerInline]
    readonly_fields = ["id", "created_at", "updated_at"]


@admin.register(FinalScore)
class FinalScoreAdmin(admin.ModelAdmin):
    list_display = [
        "session", "overall_score", "grade",
        "technical_score", "communication_score",
    ]
    list_filter = ["grade"]
    readonly_fields = ["id", "created_at"]


@admin.register(ImprovementPlan)
class ImprovementPlanAdmin(admin.ModelAdmin):
    list_display = ["user", "session", "timeline_weeks", "created_at"]
    readonly_fields = ["id", "created_at"]
