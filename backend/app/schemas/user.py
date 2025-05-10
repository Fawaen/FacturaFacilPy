from typing import Optional
from pydantic import BaseModel, EmailStr, validator
import re

class UserBase(BaseModel):
    email: EmailStr
    nombre: Optional[str] = None
    apellido: Optional[str] = None
    ruc: str

    @validator('ruc')
    def validate_ruc(cls, v):
        # Validación básica de RUC paraguayo
        if not re.match(r'^\d{6,8}-\d$', v):
            raise ValueError('RUC debe tener formato válido (ej: 1234567-1)')
        return v

class UserCreate(UserBase):
    password: str

    @validator('password')
    def password_strength(cls, v):
        if len(v) < 8:
            raise ValueError('La contraseña debe tener al menos 8 caracteres')
        return v

class UserUpdate(BaseModel):
    nombre: Optional[str] = None
    apellido: Optional[str] = None
    email: Optional[EmailStr] = None

class UserInDB(UserBase):
    id: int
    activo: bool
    plan_suscripcion_id: Optional[int] = None

    class Config:
        orm_mode = True

class User(UserInDB):
    pass
