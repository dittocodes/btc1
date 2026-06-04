"""Mock payment checkout for mentor bookings (Stripe/Razorpay integration point)."""

from fastapi import APIRouter, Depends
from pydantic import BaseModel, Field

from app.deps import get_current_user
from app.models import User

router = APIRouter(prefix="/payments", tags=["payments"])


class CheckoutRequest(BaseModel):
    amount_inr: int = Field(gt=0)
    description: str = Field(min_length=3, max_length=200)
    mentor_id: str | None = None


@router.post("/checkout")
async def checkout(body: CheckoutRequest, me: User = Depends(get_current_user)) -> dict:
    return {
        "ok": True,
        "provider": "mock",
        "payment_id": f"pay_mock_{me.id[:8]}",
        "amount_inr": body.amount_inr,
        "description": body.description,
        "status": "succeeded",
    }
