"""
User Views - Authentication, profile, resume upload endpoints.
"""

import requests
from django.conf import settings
from rest_framework import status, generics, permissions
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.parsers import MultiPartParser
from rest_framework_simplejwt.tokens import RefreshToken

from .models import User
from .serializers import (
    UserRegistrationSerializer,
    UserLoginSerializer,
    UserProfileSerializer,
    GoogleAuthSerializer,
    ResumeUploadSerializer,
)


def get_tokens_for_user(user: User) -> dict:
    """Generate JWT token pair for a user."""
    refresh = RefreshToken.for_user(user)
    return {
        "refresh": str(refresh),
        "access": str(refresh.access_token),
    }


class RegisterView(generics.CreateAPIView):
    """User registration endpoint."""

    serializer_class = UserRegistrationSerializer
    permission_classes = [permissions.AllowAny]

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        tokens = get_tokens_for_user(user)
        return Response(
            {
                "user": UserProfileSerializer(user).data,
                "tokens": tokens,
            },
            status=status.HTTP_201_CREATED,
        )


class LoginView(APIView):
    """User login endpoint."""

    permission_classes = [permissions.AllowAny]

    def post(self, request):
        serializer = UserLoginSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.validated_data["user"]
        tokens = get_tokens_for_user(user)
        return Response(
            {
                "user": UserProfileSerializer(user).data,
                "tokens": tokens,
            }
        )


class GoogleAuthView(APIView):
    """Google OAuth authentication endpoint."""

    permission_classes = [permissions.AllowAny]

    def post(self, request):
        serializer = GoogleAuthSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        token = serializer.validated_data["token"]

        # Verify Google token
        try:
            google_response = requests.get(
                "https://www.googleapis.com/oauth2/v3/userinfo",
                headers={"Authorization": f"Bearer {token}"},
                timeout=10,
            )
            google_response.raise_for_status()
            google_data = google_response.json()
        except requests.RequestException:
            return Response(
                {"error": "Invalid Google token."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        google_id = google_data.get("sub")
        email = google_data.get("email")
        first_name = google_data.get("given_name", "")
        last_name = google_data.get("family_name", "")
        avatar_url = google_data.get("picture", "")

        # Get or create user
        user, created = User.objects.get_or_create(
            google_id=google_id,
            defaults={
                "email": email,
                "username": email.split("@")[0],
                "first_name": first_name,
                "last_name": last_name,
                "avatar_url": avatar_url,
            },
        )

        if not created:
            user.avatar_url = avatar_url
            user.save(update_fields=["avatar_url"])

        tokens = get_tokens_for_user(user)
        return Response(
            {
                "user": UserProfileSerializer(user).data,
                "tokens": tokens,
                "is_new_user": created,
            }
        )


class ProfileView(generics.RetrieveUpdateAPIView):
    """User profile read/update endpoint."""

    serializer_class = UserProfileSerializer

    def get_object(self):
        return self.request.user


class ResumeUploadView(APIView):
    """Resume upload and parsing endpoint."""

    parser_classes = [MultiPartParser]

    def post(self, request):
        serializer = ResumeUploadSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        resume_file = serializer.validated_data["resume"]
        user = request.user
        user.resume_url = resume_file
        user.save(update_fields=["resume_url"])

        # Trigger async resume parsing
        from apps.interviews.tasks import parse_resume_task
        parse_resume_task.delay(str(user.id))

        return Response(
            {"message": "Resume uploaded successfully. Parsing in progress."},
            status=status.HTTP_200_OK,
        )


class LogoutView(APIView):
    """Logout endpoint - blacklist refresh token."""

    def post(self, request):
        try:
            refresh_token = request.data.get("refresh")
            token = RefreshToken(refresh_token)
            token.blacklist()
            return Response(
                {"message": "Successfully logged out."},
                status=status.HTTP_200_OK,
            )
        except Exception:
            return Response(
                {"error": "Invalid token."},
                status=status.HTTP_400_BAD_REQUEST,
            )
