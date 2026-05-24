"""
Interview Models - Core interview session, questions, answers, and metrics.
"""

import uuid
from django.db import models
from django.conf import settings


class InterviewSession(models.Model):
    """Represents a single mock interview session."""

    class Status(models.TextChoices):
        SCHEDULED = "scheduled", "Scheduled"
        IN_PROGRESS = "in_progress", "In Progress"
        COMPLETED = "completed", "Completed"
        CANCELLED = "cancelled", "Cancelled"

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="interviews",
    )
    template = models.ForeignKey(
        "templates_engine.CompanyTemplate",
        on_delete=models.SET_NULL,
        null=True,
        related_name="interviews",
    )
    status = models.CharField(
        max_length=20, choices=Status.choices, default=Status.SCHEDULED
    )
    role = models.CharField(max_length=100, default="Software Engineer")
    scheduled_at = models.DateTimeField(null=True, blank=True)
    started_at = models.DateTimeField(null=True, blank=True)
    ended_at = models.DateTimeField(null=True, blank=True)
    duration_minutes = models.IntegerField(default=30)
    recording_url = models.FileField(
        upload_to="recordings/", blank=True, null=True
    )
    recording_encrypted = models.BooleanField(default=False)
    overall_difficulty = models.FloatField(default=0.5)
    notes = models.TextField(blank=True, null=True)
    metadata = models.JSONField(default=dict, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "interview_sessions"
        ordering = ["-created_at"]

    def __str__(self) -> str:
        return f"Interview {self.id} - {self.user.email} ({self.status})"


class Question(models.Model):
    """Individual question asked during an interview."""

    class Category(models.TextChoices):
        TECHNICAL = "technical", "Technical"
        BEHAVIORAL = "behavioral", "Behavioral"
        SITUATIONAL = "situational", "Situational"
        SYSTEM_DESIGN = "system_design", "System Design"
        CODING = "coding", "Coding"
        HR = "hr", "HR"

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    session = models.ForeignKey(
        InterviewSession, on_delete=models.CASCADE, related_name="questions"
    )
    text = models.TextField()
    category = models.CharField(
        max_length=20, choices=Category.choices, default=Category.TECHNICAL
    )
    difficulty = models.FloatField(default=0.5)
    order = models.IntegerField(default=0)
    is_followup = models.BooleanField(default=False)
    parent_question = models.ForeignKey(
        "self", on_delete=models.SET_NULL, null=True, blank=True, related_name="followups"
    )
    expected_topics = models.JSONField(default=list, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "questions"
        ordering = ["order"]

    def __str__(self) -> str:
        return f"Q{self.order}: {self.text[:80]}"


class Answer(models.Model):
    """User's answer to an interview question."""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    question = models.OneToOneField(
        Question, on_delete=models.CASCADE, related_name="answer"
    )
    session = models.ForeignKey(
        InterviewSession, on_delete=models.CASCADE, related_name="answers"
    )
    text = models.TextField(help_text="Transcribed answer text")
    audio_url = models.FileField(upload_to="answers/audio/", blank=True, null=True)
    duration_seconds = models.FloatField(default=0)
    technical_score = models.FloatField(default=0)
    communication_score = models.FloatField(default=0)
    confidence_score = models.FloatField(default=0)
    behavioral_score = models.FloatField(default=0)
    relevance_score = models.FloatField(default=0)
    star_analysis = models.JSONField(default=dict, blank=True)
    ai_feedback = models.TextField(blank=True, null=True)
    key_topics_covered = models.JSONField(default=list, blank=True)
    improvement_tips = models.JSONField(default=list, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "answers"
        ordering = ["created_at"]

    def __str__(self) -> str:
        return f"Answer to Q{self.question.order}"


class SpeechMetrics(models.Model):
    """Speech analysis metrics for an answer."""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    answer = models.OneToOneField(
        Answer, on_delete=models.CASCADE, related_name="speech_metrics"
    )
    words_per_minute = models.FloatField(default=0)
    filler_word_count = models.IntegerField(default=0)
    filler_words_detail = models.JSONField(default=dict, blank=True)
    vocabulary_richness = models.FloatField(default=0)
    sentiment_polarity = models.FloatField(default=0)
    sentiment_label = models.CharField(max_length=20, default="neutral")
    grammar_issues = models.JSONField(default=list, blank=True)
    grammar_score = models.FloatField(default=0)
    clarity_score = models.FloatField(default=0)
    pause_count = models.IntegerField(default=0)
    avg_pause_duration = models.FloatField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "speech_metrics"

    def __str__(self) -> str:
        return f"Speech metrics for {self.answer}"


class VisionMetrics(models.Model):
    """Computer vision metrics for an answer segment."""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    session = models.ForeignKey(
        InterviewSession, on_delete=models.CASCADE, related_name="vision_metrics"
    )
    timestamp_start = models.FloatField(default=0)
    timestamp_end = models.FloatField(default=0)
    eye_contact_percentage = models.FloatField(default=0)
    head_movement_score = models.FloatField(default=0)
    posture_stability_score = models.FloatField(default=0)
    smile_frequency = models.FloatField(default=0)
    nervous_gesture_count = models.IntegerField(default=0)
    overall_confidence = models.FloatField(default=0)
    frame_data = models.JSONField(default=list, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "vision_metrics"
        ordering = ["timestamp_start"]

    def __str__(self) -> str:
        return f"Vision metrics [{self.timestamp_start}-{self.timestamp_end}]"


class FinalScore(models.Model):
    """Computed final score for an interview session."""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    session = models.OneToOneField(
        InterviewSession, on_delete=models.CASCADE, related_name="final_score"
    )
    technical_score = models.FloatField(default=0)
    communication_score = models.FloatField(default=0)
    confidence_score = models.FloatField(default=0)
    behavioral_score = models.FloatField(default=0)
    overall_score = models.FloatField(default=0)
    weight_technical = models.FloatField(default=0.4)
    weight_communication = models.FloatField(default=0.25)
    weight_confidence = models.FloatField(default=0.2)
    weight_behavioral = models.FloatField(default=0.15)
    percentile_rank = models.FloatField(default=0)
    grade = models.CharField(max_length=5, default="C")
    strengths = models.JSONField(default=list, blank=True)
    weaknesses = models.JSONField(default=list, blank=True)
    summary = models.TextField(blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "final_scores"

    def __str__(self) -> str:
        return f"Score: {self.overall_score}/100 ({self.grade})"

    def compute_overall(self) -> float:
        """Compute weighted overall score."""
        self.overall_score = round(
            (self.technical_score * self.weight_technical)
            + (self.communication_score * self.weight_communication)
            + (self.confidence_score * self.weight_confidence)
            + (self.behavioral_score * self.weight_behavioral),
            2,
        )
        self._assign_grade()
        return self.overall_score

    def _assign_grade(self) -> None:
        """Assign letter grade based on overall score."""
        score = self.overall_score
        if score >= 90:
            self.grade = "A+"
        elif score >= 80:
            self.grade = "A"
        elif score >= 70:
            self.grade = "B"
        elif score >= 60:
            self.grade = "C"
        elif score >= 50:
            self.grade = "D"
        else:
            self.grade = "F"


class ImprovementPlan(models.Model):
    """AI-generated improvement roadmap for a user."""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="improvement_plans",
    )
    session = models.ForeignKey(
        InterviewSession,
        on_delete=models.CASCADE,
        related_name="improvement_plans",
    )
    focus_areas = models.JSONField(default=list, blank=True)
    short_term_goals = models.JSONField(default=list, blank=True)
    long_term_goals = models.JSONField(default=list, blank=True)
    recommended_resources = models.JSONField(default=list, blank=True)
    practice_questions = models.JSONField(default=list, blank=True)
    timeline_weeks = models.IntegerField(default=4)
    ai_notes = models.TextField(blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "improvement_plans"
        ordering = ["-created_at"]

    def __str__(self) -> str:
        return f"Plan for {self.user.email} - Session {self.session.id}"
