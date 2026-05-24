"""
Seed script - Populate database with default company templates.
Run with: python manage.py shell < utils/seed_templates.py
"""

import django
import os

os.environ.setdefault("DJANGO_SETTINGS_MODULE", "config.settings")
django.setup()

from apps.templates_engine.models import CompanyTemplate

TEMPLATES = [
    {
        "name": "FAANG Interview",
        "company_type": "faang",
        "description": "Google/Meta/Amazon style interview with system design, coding, and behavioral rounds.",
        "difficulty_level": "hard",
        "icon": "building-2",
        "color": "#4285F4",
        "time_limit_minutes": 45,
        "max_questions": 12,
        "weight_technical": 0.45,
        "weight_communication": 0.20,
        "weight_confidence": 0.20,
        "weight_behavioral": 0.15,
        "supported_roles": ["Frontend Engineer", "Backend Engineer", "Full Stack", "ML Engineer", "Data Scientist"],
        "category_distribution": {"technical": 0.4, "system_design": 0.25, "coding": 0.2, "behavioral": 0.15},
        "question_style": {"depth": "deep", "follow_ups": True, "coding_required": True},
    },
    {
        "name": "Service Company",
        "company_type": "service",
        "description": "TCS/Infosys/Wipro style interview focusing on fundamentals and communication.",
        "difficulty_level": "medium",
        "icon": "users",
        "color": "#10B981",
        "time_limit_minutes": 30,
        "max_questions": 10,
        "weight_technical": 0.35,
        "weight_communication": 0.30,
        "weight_confidence": 0.20,
        "weight_behavioral": 0.15,
        "supported_roles": ["Software Engineer", "Frontend Developer", "Backend Developer", "QA Engineer"],
        "category_distribution": {"technical": 0.5, "behavioral": 0.3, "hr": 0.2},
        "question_style": {"depth": "moderate", "follow_ups": True, "coding_required": False},
    },
    {
        "name": "Startup Interview",
        "company_type": "startup",
        "description": "Fast-paced startup interview focusing on problem-solving and cultural fit.",
        "difficulty_level": "medium",
        "icon": "rocket",
        "color": "#F59E0B",
        "time_limit_minutes": 30,
        "max_questions": 8,
        "weight_technical": 0.35,
        "weight_communication": 0.25,
        "weight_confidence": 0.25,
        "weight_behavioral": 0.15,
        "supported_roles": ["Full Stack Developer", "Frontend Engineer", "Backend Engineer", "DevOps"],
        "category_distribution": {"technical": 0.4, "situational": 0.3, "behavioral": 0.3},
        "question_style": {"depth": "practical", "follow_ups": True, "coding_required": False},
    },
    {
        "name": "HR Round",
        "company_type": "hr",
        "description": "HR and behavioral interview with focus on soft skills and cultural fit.",
        "difficulty_level": "easy",
        "icon": "heart-handshake",
        "color": "#EC4899",
        "time_limit_minutes": 25,
        "max_questions": 8,
        "weight_technical": 0.10,
        "weight_communication": 0.35,
        "weight_confidence": 0.25,
        "weight_behavioral": 0.30,
        "supported_roles": ["Any Role"],
        "category_distribution": {"behavioral": 0.5, "situational": 0.3, "hr": 0.2},
        "question_style": {"depth": "moderate", "follow_ups": True, "coding_required": False},
    },
    {
        "name": "Technical Deep Dive",
        "company_type": "technical",
        "description": "Pure technical interview with DSA, system design, and domain expertise.",
        "difficulty_level": "hard",
        "icon": "code-2",
        "color": "#8B5CF6",
        "time_limit_minutes": 45,
        "max_questions": 10,
        "weight_technical": 0.55,
        "weight_communication": 0.15,
        "weight_confidence": 0.15,
        "weight_behavioral": 0.15,
        "supported_roles": ["Backend Engineer", "Systems Engineer", "ML Engineer", "Data Engineer"],
        "category_distribution": {"technical": 0.5, "coding": 0.3, "system_design": 0.2},
        "question_style": {"depth": "deep", "follow_ups": True, "coding_required": True},
    },
]


def seed():
    """Create default templates if they don't exist."""
    created_count = 0
    for template_data in TEMPLATES:
        _, created = CompanyTemplate.objects.get_or_create(
            name=template_data["name"],
            defaults=template_data,
        )
        if created:
            created_count += 1
            print(f"  Created: {template_data['name']}")

    print(f"\nSeeded {created_count} templates ({len(TEMPLATES) - created_count} already existed)")


if __name__ == "__main__":
    seed()
else:
    seed()
