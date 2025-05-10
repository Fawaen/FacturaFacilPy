from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.user import User
from app.schemas.subscription import SubscriptionPlan
from app.core.dependencies import get_current_active_user
from app.crud.subscription import get_subscription_plans

router = APIRouter(prefix="/plans", tags=["plans"])

@router.get("/", response_model=List[SubscriptionPlan])
async def read_subscription_plans(
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db)
):
    """
    Obtiene todos los planes de suscripción disponibles.
    """
    plans = get_subscription_plans(db, skip, limit)
    return plans
