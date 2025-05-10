from typing import Optional
from datetime import date
from decimal import Decimal
from pydantic import BaseModel

class SubscriptionPlanBase(BaseModel):
    nombre_plan: str
    precio_mensual: Decimal
    limite_facturas_mes: Optional[int] = None
    descripcion: Optional[str] = None

class SubscriptionPlanCreate(SubscriptionPlanBase):
    pass

class SubscriptionPlanUpdate(SubscriptionPlanBase):
    pass

class SubscriptionPlanInDB(SubscriptionPlanBase):
    id: int

    class Config:
        orm_mode = True

class SubscriptionPlan(SubscriptionPlanInDB):
    pass

class UserSubscriptionBase(BaseModel):
    usuario_id: int
    plan_id: int
    fecha_inicio: date
    fecha_fin: Optional[date] = None
    estado_pago: str

class UserSubscriptionCreate(UserSubscriptionBase):
    pass

class UserSubscriptionUpdate(BaseModel):
    fecha_fin: Optional[date] = None
    estado_pago: Optional[str] = None

class UserSubscriptionInDB(UserSubscriptionBase):
    id: int

    class Config:
        orm_mode = True

class UserSubscription(UserSubscriptionInDB):
    pass
