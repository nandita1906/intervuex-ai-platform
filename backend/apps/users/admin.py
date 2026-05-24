from django.contrib import admin
from .models import User


@admin.register(User)
class UserAdmin(admin.ModelAdmin):
    """Admin configuration for User model."""

    list_display = ["email", "username", "role", "plan", "is_active", "created_at"]
    list_filter = ["role", "plan", "is_active"]
    search_fields = ["email", "username", "first_name", "last_name"]
    readonly_fields = ["id", "created_at", "updated_at"]
