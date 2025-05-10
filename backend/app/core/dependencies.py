from fastapi import Depends, Security
from fastapi.security import OAuth2PasswordBearer
from jose import jwt, JWTError
from sqlalchemy.orm import Session
from pydantic import ValidationError

from app.core.config import settings
from app.core.exceptions import CredentialsException
from app.database import get_db
from app.models.user import User
from app.schemas.token import TokenPayload

oauth2_scheme = OAuth2PasswordBearer(tokenUrl=f"{settings.API_V1_STR}/auth/token")

async def get_current_user(
    db: Session = Depends(get_db),
    token: str = Depends(oauth2_scheme)
) -> User:
    """
    Get the current authenticated user based on the JWT token.
    """
    try:
        payload = jwt.decode(
            token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM]
        )
        token_data = TokenPayload(**payload)
    except (JWTError, ValidationError):
        raise CredentialsException()
    
    user = db.query(User).filter(User.id == token_data.sub).first()
    if not user:
        raise CredentialsException()
    if not user.activo:
        raise CredentialsException(detail="Inactive user")
    
    return user

def get_current_active_user(
    current_user: User = Security(get_current_user),
) -> User:
    """
    Get the current active user.
    """
    if not current_user.activo:
        raise CredentialsException(detail="Inactive user")
    return current_user
