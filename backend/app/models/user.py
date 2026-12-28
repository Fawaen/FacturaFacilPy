from sqlalchemy import Boolean, Column, Integer, String, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func

from app.database import Base

class User(Base):
    __tablename__ = "usuarios"

    id = Column(Integer, primary_key=True, index=True)
    nombre = Column(String)
    apellido = Column(String)
    email = Column(String, unique=True, index=True, nullable=False)
    hashed_password = Column(String, nullable=True)
    ruc = Column(String, unique=True, index=True, nullable=True)
    oauth_id = Column(String, unique=True, index=True, nullable=True)
    plan_suscripcion_id = Column(Integer, ForeignKey("planes_suscripcion.id"), nullable=True)
    fecha_registro = Column(DateTime(timezone=True), server_default=func.now())
    activo = Column(Boolean, default=True)

    # Relationships
    facturas = relationship("Invoice", back_populates="usuario")
    plan_suscripcion = relationship("SubscriptionPlan", back_populates="usuarios")
    suscripciones = relationship("UserSubscription", back_populates="usuario")
    jobs = relationship("UploadJob", back_populates="usuario")
