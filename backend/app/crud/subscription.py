from typing import List, Optional
from sqlalchemy.orm import Session
from sqlalchemy import and_
from datetime import date

from app.models.subscription import SubscriptionPlan, UserSubscription

def get_subscription_plan(db: Session, plan_id: int) -> Optional[SubscriptionPlan]:
    return db.query(SubscriptionPlan).filter(SubscriptionPlan.id == plan_id).first()

def get_subscription_plans(db: Session, skip: int = 0, limit: int = 100) -> List[SubscriptionPlan]:
    return db.query(SubscriptionPlan).offset(skip).limit(limit).all()

def create_subscription_plan(db: Session, plan_data: dict) -> SubscriptionPlan:
    db_plan = SubscriptionPlan(**plan_data)
    db.add(db_plan)
    db.commit()
    db.refresh(db_plan)
    return db_plan

def get_user_subscription(db: Session, user_id: int) -> Optional[UserSubscription]:
    return db.query(UserSubscription).filter(
        and_(
            UserSubscription.usuario_id == user_id,
            UserSubscription.fecha_fin >= date.today()
        )
    ).order_by(UserSubscription.fecha_inicio.desc()).first()

def create_user_subscription(db: Session, subscription_data: dict) -> UserSubscription:
    db_subscription = UserSubscription(**subscription_data)
    db.add(db_subscription)
    db.commit()
    db.refresh(db_subscription)
    return db_subscription

def update_user_subscription(db: Session, subscription_id: int, update_data: dict) -> Optional[UserSubscription]:
    db_subscription = db.query(UserSubscription).filter(UserSubscription.id == subscription_id).first()
    if not db_subscription:
        return None
    
    for field, value in update_data.items():
        setattr(db_subscription, field, value)
    
    db.commit()
    db.refresh(db_subscription)
    return db_subscription
