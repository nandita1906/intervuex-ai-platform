"""
Template Serializers.
"""

from rest_framework import serializers
from .models import CompanyTemplate, TemplateQuestion


class TemplateQuestionSerializer(serializers.ModelSerializer):
    class Meta:
        model = TemplateQuestion
        fields = "__all__"
        read_only_fields = ["id"]


class CompanyTemplateListSerializer(serializers.ModelSerializer):
    class Meta:
        model = CompanyTemplate
        fields = [
            "id", "name", "company_type", "description", "difficulty_level",
            "icon", "color", "time_limit_minutes", "max_questions",
            "supported_roles", "is_premium", "usage_count",
        ]


class CompanyTemplateDetailSerializer(serializers.ModelSerializer):
    seed_questions = TemplateQuestionSerializer(many=True, read_only=True)

    class Meta:
        model = CompanyTemplate
        fields = "__all__"
        read_only_fields = ["id", "usage_count", "created_at", "updated_at"]
