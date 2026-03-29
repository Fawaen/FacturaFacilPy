from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.user import User
from app.schemas.job import Job, JobDetail
from app.core.dependencies import get_current_active_user
from app.crud.job import get_user_jobs, get_user_job

router = APIRouter(prefix="/jobs", tags=["jobs"])


@router.get("/", response_model=List[Job])
async def read_jobs(
    skip: int = 0,
    limit: int = 50,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db),
):
    """
    Obtiene todos los trabajos de carga del usuario, ordenados del más reciente al más antiguo.
    """
    return get_user_jobs(db, current_user.id, skip, limit)


@router.get("/{job_id}", response_model=JobDetail)
async def read_job(
    job_id: int,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db),
):
    """
    Obtiene el detalle de un trabajo de carga, incluyendo el resultado de cada archivo.
    """
    job = get_user_job(db, job_id, current_user.id)
    if not job:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Trabajo no encontrado",
        )
    return job
