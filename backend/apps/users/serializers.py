"""
User Serializers - Registration, login, profile management.
"""

from rest_framework import serializers
from django.contrib.auth import authenticate
from django.contrib.auth.password_validation import validate_password
from .models import User


class UserRegistrationSerializer(serializers.ModelSerializer):
    """Serializer for user registration."""

    password = serializers.CharField(
        write_only=True, required=True, validators=[validate_password]
    )
    password_confirm = serializers.CharField(write_only=True, required=True)

    class Meta:
        model = User
        fields = [
            "email", "username", "password", "password_confirm",
            "first_name", "last_name", "phone",
        ]

    def validate(self, attrs: dict) -> dict:
        """Validate that passwords match."""
        if attrs["password"] != attrs["password_confirm"]:
            raise serializers.ValidationError(
                {"password": "Passwords do not match."}
            )
        return attrs

    def create(self, validated_data: dict) -> User:
        """Create new user with hashed password."""
        validated_data.pop("password_confirm")
        user = User.objects.create_user(**validated_data)
        return user


class UserLoginSerializer(serializers.Serializer):
    """Serializer for user login."""

    email = serializers.EmailField(required=True)
    password = serializers.CharField(required=True, write_only=True)

    def validate(self, attrs: dict) -> dict:
        """Authenticate user credentials."""
        user = authenticate(
            username=attrs["email"], password=attrs["password"]
        )
        if not user:
            raise serializers.ValidationError("Invalid email or password.")
        if not user.is_active:
            raise serializers.ValidationError("Account is deactivated.")
        attrs["user"] = user
        return attrs


class UserProfileSerializer(serializers.ModelSerializer):
    """Serializer for user profile read/update."""

    class Meta:
        model = User
        fields = [
            "id", "email", "username", "first_name", "last_name",
            "role", "plan", "avatar_url", "phone", "bio",
            "skills", "interviews_remaining", "is_pro",
            "can_take_interview", "created_at", "updated_at",
        ]
        read_only_fields = [
            "id", "email", "role", "plan", "interviews_remaining",
            "is_pro", "can_take_interview", "created_at", "updated_at",
        ]


class GoogleAuthSerializer(serializers.Serializer):
    """Serializer for Google OAuth authentication."""

    token = serializers.CharField(required=True, help_text="Google OAuth token")


class ResumeUploadSerializer(serializers.Serializer):
    """Serializer for resume file upload."""

    resume = serializers.FileField(required=True)

    def validate_resume(self, value):
        """Validate file is PDF and within size limit."""
        if not value.name.endswith(".pdf"):
            raise serializers.ValidationError("Only PDF files are accepted.")
        if value.size > 10 * 1024 * 1024:  # 10MB
            raise serializers.ValidationError("File size must be under 10MB.")
        return value
