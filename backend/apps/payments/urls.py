from django.urls import path
from . import views

app_name = "payments"

urlpatterns = [
    path("checkout/", views.CreateCheckoutSessionView.as_view(), name="checkout"),
    path("webhook/", views.StripeWebhookView.as_view(), name="webhook"),
    path("status/", views.SubscriptionStatusView.as_view(), name="status"),
    path("cancel/", views.CancelSubscriptionView.as_view(), name="cancel"),
]
