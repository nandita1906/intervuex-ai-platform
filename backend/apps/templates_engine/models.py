"""
Company Template Models - Configurable interview templates.
"""

import uuid
from django.db import models


class CompanyTemplate(models.Model):
    """Predefined interview template for different company types."""

    class CompanyType(models.TextChoices):
        FAANG = "faang", "FAANG"
        SERVICE = "service", "Service Company"
        STARTUP = "startup", "Startup"
        HR = "hr", "HR Round"
        TECHNICAL = "technical", "Technical Round"
        CUSTOM = "custom", "Custom"

    class DifficultyLevel(models.TextChoices):
        EASY = "easy", "Easy"
        MEDIUM = "medium", "Medium"
        HARD = "hard", "Hard"
        EXPERT = "expert", "Expert"

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    name = models.CharField(max_length=200)
    company_type = models.CharField(
        max_length=20, choices=CompanyType.choices, default=CompanyType.TECHNICAL
    )
    description = models.TextField(blank=True)
    difficulty_level = models.CharField(
        max_length=10, choices=DifficultyLevel.choices, default=DifficultyLevel.MEDIUM
    )
    icon = models.CharField(max_length=50, default="briefcase")
    color = models.CharField(max_length=7, default="#6366F1")

    # Question configuration
    question_style = models.JSONField(
        default=dict,
        blank=True,
        help_text="Configuration for question generation style",
    )
    time_limit_minutes = models.IntegerField(default=30)
    max_questions = models.IntegerField(default=10)

    # Weight distribution for scoring
    weight_technical = models.FloatField(default=0.4)
    weight_communication = models.FloatField(default=0.25)
    weight_confidence = models.FloatField(default=0.2)
    weight_behavioral = models.FloatField(default=0.15)

    # Roles this template supports
    supported_roles = models.JSONField(
        default=list,
        blank=True,
        help_text="List of roles this template is designed for",
    )

    # Question categories distribution
    category_distribution = models.JSONField(
        default=dict,
        blank=True,
        help_text="Distribution of question categories (e.g., {'technical': 0.6, 'behavioral': 0.4})",
    )

    is_active = models.BooleanField(default=True)
    is_premium = models.BooleanField(default=False)
    usage_count = models.IntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "company_templates"
        ordering = ["-usage_count"]

    def __str__(self) -> str:
        return f"{self.name} ({self.company_type})"


class TemplateQuestion(models.Model):
    """Pre-seeded questions for a template (used as prompts for AI)."""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    template = models.ForeignKey(
        CompanyTemplate, on_delete=models.CASCADE, related_name="seed_questions"
    )
    text = models.TextField()
    category = models.CharField(max_length=20, default="technical")
    difficulty = models.FloatField(default=0.5)
    tags = models.JSONField(default=list, blank=True)
    is_active = models.BooleanField(default=True)

    class Meta:
        db_table = "template_questions"

    def __str__(self) -> str:
        return f"{self.text[:60]}"
