from datetime import timedelta
from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.security import create_access_token
from app.database import get_db
from app.schemas.token import Token
import requests as http_requests
from app.schemas.user import UserCreate, User, OAuthRequest
from app.crud.user import authenticate_user, create_user, get_user_by_email, get_user_by_ruc, get_user_by_oauth_id, create_oauth_user
from app.services.ruc_validator import validate_paraguayan_ruc

router = APIRouter(prefix="/auth", tags=["auth"])


def _fetch_google_user(access_token: str) -> dict:
    resp = http_requests.get(
        "https://www.googleapis.com/userinfo/v2/me",
        headers={"Authorization": f"Bearer {access_token}"},
        timeout=10,
    )
    if resp.status_code != 200:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Token de Google inválido")
    return resp.json()


OAUTH_PROVIDERS = {
    "google": _fetch_google_user,
}


@router.post("/token", response_model=Token)
async def login_for_access_token(
    form_data: OAuth2PasswordRequestForm = Depends(),
    db: Session = Depends(get_db)
):
    user = authenticate_user(db, form_data.username, form_data.password)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Credenciales incorrectas",
            headers={"WWW-Authenticate": "Bearer"},
        )

    access_token_expires = timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(subject=user.id, expires_delta=access_token_expires)
    return {"access_token": access_token, "token_type": "bearer"}


@router.post("/register", response_model=User)
async def register_user(
    user_in: UserCreate,
    db: Session = Depends(get_db)
):
    db_user = get_user_by_email(db, email=user_in.email)
    if db_user:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="El email ya está registrado")

    db_user = get_user_by_ruc(db, ruc=user_in.ruc)
    if db_user:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="El RUC ya está registrado")

    is_valid, error_message = validate_paraguayan_ruc(user_in.ruc)
    if not is_valid:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=f"RUC inválido: {error_message}")

    return create_user(db, user_in)


@router.post("/oauth", response_model=Token)
async def oauth_login(
    data: OAuthRequest,
    db: Session = Depends(get_db)
):
    """
    Autentica o registra un usuario mediante OAuth (Google, GitHub, etc.).
    """
    fetch_user = OAUTH_PROVIDERS.get(data.provider)
    provider_data = fetch_user(data.access_token)
    email = provider_data.get("email")
    provider_id = str(provider_data.get("id", ""))

    if not email:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="No se pudo obtener el email del proveedor")

    user = get_user_by_oauth_id(db, provider_id) or get_user_by_email(db, email)

    if not user:
        user = create_oauth_user(
            db,
            email=email,
            nombre=provider_data.get("given_name") or provider_data.get("name", "").split(" ")[0],
            apellido=provider_data.get("family_name") or " ".join(provider_data.get("name", "").split(" ")[1:]),
            oauth_id=provider_id,
        )
    elif not user.oauth_id:
        user.oauth_id = provider_id
        db.commit()
        db.refresh(user)

    access_token_expires = timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(subject=user.id, expires_delta=access_token_expires)
    return {"access_token": access_token, "token_type": "bearer"}
