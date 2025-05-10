from sqlalchemy import Column, Integer, String, Numeric, Text, Date, ForeignKey
from sqlalchemy.orm import relationship

from app.database import Base

class SubscriptionPlan(Base):
    __tablename__ = "planes_suscripcion"

    id = Column(Integer, primary_key=True, index=True)
    nombre_plan = Column(String, unique=True, nullable=False)
    precio_mensual = Column(Numeric, nullable=False)
    limite_facturas_mes = Column(Integer, nullable=True)
    descripcion = Column(Text)

    # Relationships
    usuarios = relationship("User", back_populates="plan_suscripcion")
    suscripciones = relationship("UserSubscription", back_populates="plan")

class UserSubscription(Base):
    __tablename__ = "suscripciones_usuario"

    id = Column(Integer, primary_key=True, index=True)
    usuario_id = Column(Integer, ForeignKey("usuarios.id"), nullable=False)
    plan_id = Column(Integer, ForeignKey("planes_suscripcion.id"), nullable=False)
    fecha_inicio = Column(Date, nullable=False)
    fecha_fin = Column(Date, nullable=True)
    estado_pago = Column(String)

    # Relationships
    usuario = relationship("User", back_populates="suscripciones")
    plan = relationship("SubscriptionPlan", back_populates="suscripciones")
