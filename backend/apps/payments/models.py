"""
Payment Models - Subscription and usage tracking.
"""

import uuid
from django.db import models
from django.conf import settings


class Subscription(models.Model):
    """User subscription record."""

    class Status(models.TextChoices):
        ACTIVE = "active", "Active"
        CANCELLED = "cancelled", "Cancelled"
        PAST_DUE = "past_due", "Past Due"
        EXPIRED = "expired", "Expired"

    class PlanType(models.TextChoices):
        FREE = "free", "Free"
        PRO_MONTHLY = "pro_monthly", "Pro Monthly"
        PRO_YEARLY = "pro_yearly", "Pro Yearly"

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="subscription",
    )
    plan_type = models.CharField(
        max_length=20, choices=PlanType.choices, default=PlanType.FREE
    )
    status = models.CharField(
        max_length=20, choices=Status.choices, default=Status.ACTIVE
    )
    stripe_subscription_id = models.CharField(max_length=255, blank=True, null=True)
    current_period_start = models.DateTimeField(null=True, blank=True)
    current_period_end = models.DateTimeField(null=True, blank=True)
    cancel_at_period_end = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "subscriptions"

    def __str__(self) -> str:
        return f"{self.user.email} - {self.plan_type} ({self.status})"


class PaymentHistory(models.Model):
    """Record of payments made."""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="payments",
    )
    stripe_payment_id = models.CharField(max_length=255)
    amount = models.DecimalField(max_digits=10, decimal_places=2)
    currency = models.CharField(max_length=3, default="usd")
    status = models.CharField(max_length=20, default="succeeded")
    description = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "payment_history"
        ordering = ["-created_at"]

    def __str__(self) -> str:
        return f"${self.amount} - {self.user.email}"


class UsageTracking(models.Model):
    """Track user's monthly usage."""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="usage_records",
    )
    month = models.DateField(help_text="First day of the month")
    interviews_used = models.IntegerField(default=0)
    interviews_limit = models.IntegerField(default=2)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "usage_tracking"
        unique_together = ["user", "month"]

    def __str__(self) -> str:
        return f"{self.user.email} - {self.month}: {self.interviews_used}/{self.interviews_limit}"
