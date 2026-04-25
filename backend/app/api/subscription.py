from fastapi import APIRouter, Depends, HTTPException, Request
from pydantic import BaseModel
from ..api.auth import get_current_user
from ..models.user import UserInDB, update_user_plan
from ..core.config import settings

router = APIRouter(prefix="/subscription", tags=["subscription"])


class CheckoutRequest(BaseModel):
    plan: str


@router.post("/checkout")
async def create_checkout(body: CheckoutRequest, user: UserInDB = Depends(get_current_user)):
    """Create Stripe checkout session."""
    if not settings.STRIPE_SECRET_KEY:
        return {
            "message": "Stripe not configured — add STRIPE_SECRET_KEY env variable",
            "checkout_url": None
        }

    try:
        import stripe
        stripe.api_key = settings.STRIPE_SECRET_KEY

        price_ids = {
            "pro": "price_pro_monthly",  # Replace with your actual Stripe price ID
        }
        price_id = price_ids.get(body.plan.lower())
        if not price_id:
            raise HTTPException(400, "Invalid plan")

        session = stripe.checkout.Session.create(
            customer_email=user.email,
            payment_method_types=["card"],
            line_items=[{"price": price_id, "quantity": 1}],
            mode="subscription",
            success_url="http://localhost:5173/dashboard?upgraded=true",
            cancel_url="http://localhost:5173/upgrade",
            metadata={"user_id": user.id},
        )
        return {"checkout_url": session.url}
    except Exception as e:
        raise HTTPException(500, str(e))


@router.get("/status")
async def subscription_status(user: UserInDB = Depends(get_current_user)):
    return {
        "plan": user.plan,
        "userId": user.id,
    }


@router.post("/cancel")
async def cancel_subscription(user: UserInDB = Depends(get_current_user)):
    """Cancel subscription and downgrade to free."""
    update_user_plan(user.id, "free")
    return {"message": "Subscription cancelled. Downgraded to free plan."}


@router.post("/webhook")
async def stripe_webhook(request: Request):
    """Handle Stripe webhooks."""
    if not settings.STRIPE_SECRET_KEY:
        return {"status": "stripe not configured"}

    try:
        import stripe
        stripe.api_key = settings.STRIPE_SECRET_KEY

        payload = await request.body()
        sig_header = request.headers.get("stripe-signature")
        event = stripe.Webhook.construct_event(
            payload, sig_header, settings.STRIPE_WEBHOOK_SECRET
        )

        if event["type"] == "checkout.session.completed":
            session = event["data"]["object"]
            user_id = session.get("metadata", {}).get("user_id")
            if user_id:
                update_user_plan(user_id, "pro")

        elif event["type"] in ("customer.subscription.deleted", "customer.subscription.paused"):
            # Handle cancellation — find user by customer ID and downgrade
            pass

        return {"status": "ok"}
    except Exception as e:
        raise HTTPException(400, str(e))
