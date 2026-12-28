from typing import Optional, List, Dict, Any
from sqlalchemy.orm import Session

from app.models.user import User
from app.schemas.user import UserCreate, UserUpdate
from app.core.security import get_password_hash, verify_password

def get_user(db: Session, user_id: int) -> Optional[User]:
    return db.query(User).filter(User.id == user_id).first()

def get_user_by_email(db: Session, email: str) -> Optional[User]:
    return db.query(User).filter(User.email == email).first()

def get_user_by_ruc(db: Session, ruc: str) -> Optional[User]:
    return db.query(User).filter(User.ruc == ruc).first()

def get_users(db: Session, skip: int = 0, limit: int = 100) -> List[User]:
    return db.query(User).offset(skip).limit(limit).all()

def create_user(db: Session, user: UserCreate) -> User:
    hashed_password = get_password_hash(user.password)
    db_user = User(
        email=user.email,
        hashed_password=hashed_password,
        nombre=user.nombre,
        apellido=user.apellido,
        ruc=user.ruc
    )
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    return db_user

def update_user(db: Session, user_id: int, user_update: UserUpdate) -> Optional[User]:
    db_user = get_user(db, user_id)
    if not db_user:
        return None
    
    update_data = user_update.dict(exclude_unset=True)
    for field, value in update_data.items():
        setattr(db_user, field, value)
    
    db.commit()
    db.refresh(db_user)
    return db_user

def get_user_by_oauth_id(db: Session, oauth_id: str) -> Optional[User]:
    return db.query(User).filter(User.oauth_id == oauth_id).first()

def create_oauth_user(db: Session, email: str, nombre: str, apellido: str, oauth_id: str) -> User:
    db_user = User(
        email=email,
        nombre=nombre,
        apellido=apellido,
        oauth_id=oauth_id,
        hashed_password=None,
        ruc=None,
    )
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    return db_user

def authenticate_user(db: Session, email: str, password: str) -> Optional[User]:
    user = get_user_by_email(db, email)
    if not user:
        return None
    if not user.hashed_password or not verify_password(password, user.hashed_password):
        return None
    return user

def update_user_subscription(db: Session, user_id: int, plan_id: Optional[int]) -> Optional[User]:
    db_user = get_user(db, user_id)
    if not db_user:
        return None
    
    db_user.plan_suscripcion_id = plan_id
    db.commit()
    db.refresh(db_user)
    return db_user
