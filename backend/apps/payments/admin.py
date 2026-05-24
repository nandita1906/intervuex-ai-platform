from django.contrib import admin
from .models import Subscription, PaymentHistory, UsageTracking


@admin.register(Subscription)
class SubscriptionAdmin(admin.ModelAdmin):
    list_display = ["user", "plan_type", "status", "created_at"]
    list_filter = ["plan_type", "status"]


@admin.register(PaymentHistory)
class PaymentHistoryAdmin(admin.ModelAdmin):
    list_display = ["user", "amount", "currency", "status", "created_at"]
    list_filter = ["status"]


@admin.register(UsageTracking)
class UsageTrackingAdmin(admin.ModelAdmin):
    list_display = ["user", "month", "interviews_used", "interviews_limit"]
