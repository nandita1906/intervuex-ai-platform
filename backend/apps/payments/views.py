"""
Payment Views - Stripe integration, subscription management.
"""

import stripe
from django.conf import settings
from rest_framework import status, permissions
from rest_framework.response import Response
from rest_framework.views import APIView

stripe.api_key = settings.STRIPE_SECRET_KEY


class CreateCheckoutSessionView(APIView):
    """Create Stripe checkout session for Pro subscription."""

    def post(self, request):
        plan = request.data.get("plan", "pro_monthly")

        price_id = {
            "pro_monthly": settings.STRIPE_SECRET_KEY and "price_monthly",
            "pro_yearly": settings.STRIPE_SECRET_KEY and "price_yearly",
        }.get(plan)

        if not price_id:
            return Response(
                {"error": "Invalid plan selected."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        try:
            # Get or create Stripe customer
            user = request.user
            if not user.stripe_customer_id:
                customer = stripe.Customer.create(
                    email=user.email,
                    name=f"{user.first_name} {user.last_name}",
                    metadata={"user_id": str(user.id)},
                )
                user.stripe_customer_id = customer.id
                user.save(update_fields=["stripe_customer_id"])

            session = stripe.checkout.Session.create(
                customer=user.stripe_customer_id,
                payment_method_types=["card"],
                line_items=[{"price": price_id, "quantity": 1}],
                mode="subscription",
                success_url=f"{settings.CORS_ALLOWED_ORIGINS[0]}/dashboard?payment=success",
                cancel_url=f"{settings.CORS_ALLOWED_ORIGINS[0]}/pricing?payment=cancelled",
                metadata={"user_id": str(user.id), "plan": plan},
            )

            return Response({"checkout_url": session.url})
        except stripe.error.StripeError as e:
            return Response(
                {"error": str(e)},
                status=status.HTTP_400_BAD_REQUEST,
            )


class StripeWebhookView(APIView):
    """Handle Stripe webhook events."""

    permission_classes = [permissions.AllowAny]

    def post(self, request):
        payload = request.body
        sig_header = request.META.get("HTTP_STRIPE_SIGNATURE")

        try:
            event = stripe.Webhook.construct_event(
                payload, sig_header, settings.STRIPE_WEBHOOK_SECRET
            )
        except (ValueError, stripe.error.SignatureVerificationError):
            return Response(status=status.HTTP_400_BAD_REQUEST)

        if event["type"] == "checkout.session.completed":
            self._handle_checkout_complete(event["data"]["object"])
        elif event["type"] == "customer.subscription.deleted":
            self._handle_subscription_cancelled(event["data"]["object"])
        elif event["type"] == "customer.subscription.updated":
            self._handle_subscription_updated(event["data"]["object"])

        return Response({"status": "ok"})

    def _handle_checkout_complete(self, session):
        """Handle successful checkout."""
        from apps.users.models import User
        from .models import Subscription

        user_id = session.get("metadata", {}).get("user_id")
        if not user_id:
            return

        try:
            user = User.objects.get(id=user_id)
            user.plan = User.Plan.PRO
            user.stripe_subscription_id = session.get("subscription")
            user.save(update_fields=["plan", "stripe_subscription_id"])

            Subscription.objects.update_or_create(
                user=user,
                defaults={
                    "plan_type": session.get("metadata", {}).get("plan", "pro_monthly"),
                    "status": Subscription.Status.ACTIVE,
                    "stripe_subscription_id": session.get("subscription"),
                },
            )
        except User.DoesNotExist:
            pass

    def _handle_subscription_cancelled(self, subscription):
        """Handle subscription cancellation."""
        from apps.users.models import User
        from .models import Subscription

        try:
            user = User.objects.get(stripe_subscription_id=subscription["id"])
            user.plan = User.Plan.FREE
            user.interviews_remaining = 2
            user.save(update_fields=["plan", "interviews_remaining"])

            Subscription.objects.filter(user=user).update(
                status=Subscription.Status.CANCELLED
            )
        except User.DoesNotExist:
            pass

    def _handle_subscription_updated(self, subscription):
        """Handle subscription update."""
        from .models import Subscription

        Subscription.objects.filter(
            stripe_subscription_id=subscription["id"]
        ).update(
            status=subscription.get("status", "active"),
            cancel_at_period_end=subscription.get("cancel_at_period_end", False),
        )


class SubscriptionStatusView(APIView):
    """Get current subscription status."""

    def get(self, request):
        from .models import Subscription

        try:
            sub = Subscription.objects.get(user=request.user)
            return Response({
                "plan": sub.plan_type,
                "status": sub.status,
                "cancel_at_period_end": sub.cancel_at_period_end,
                "current_period_end": sub.current_period_end,
            })
        except Subscription.DoesNotExist:
            return Response({
                "plan": "free",
                "status": "active",
                "cancel_at_period_end": False,
                "current_period_end": None,
            })


class CancelSubscriptionView(APIView):
    """Cancel current subscription."""

    def post(self, request):
        user = request.user
        if not user.stripe_subscription_id:
            return Response(
                {"error": "No active subscription."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        try:
            stripe.Subscription.modify(
                user.stripe_subscription_id,
                cancel_at_period_end=True,
            )
            return Response({"message": "Subscription will cancel at period end."})
        except stripe.error.StripeError as e:
            return Response(
                {"error": str(e)},
                status=status.HTTP_400_BAD_REQUEST,
            )
