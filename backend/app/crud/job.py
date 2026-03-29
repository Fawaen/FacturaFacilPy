from typing import List, Optional
from sqlalchemy.orm import Session, joinedload

from app.models.job import UploadJob

TERMINAL_STATES = {"procesada_ok", "error_lectura", "no_es_factura", "error_ruc_no_coincide","error_duplicado"}
FAILED_STATES = {"error_lectura", "no_es_factura", "error_ruc_no_coincide","error_duplicado"}


def _build_job_dict(job: UploadJob) -> dict:
    facturas = job.facturas
    total = len(facturas)
    exitosos = sum(1 for f in facturas if f.estado_procesamiento == "procesada_ok")
    fallidos = sum(1 for f in facturas if f.estado_procesamiento in FAILED_STATES)
    still_processing = any(f.estado_procesamiento not in TERMINAL_STATES for f in facturas)

    if still_processing:
        estado = "procesando"
    elif fallidos > 0:
        estado = "completado_con_errores"
    else:
        estado = "completado"

    return {
        "id": job.id,
        "usuario_id": job.usuario_id,
        "fecha_creacion": job.fecha_creacion,
        "total_archivos": total,
        "exitosos": exitosos,
        "fallidos": fallidos,
        "estado": estado,
    }


def create_job(db: Session, usuario_id: int) -> UploadJob:
    job = UploadJob(usuario_id=usuario_id)
    db.add(job)
    db.commit()
    db.refresh(job)
    return job


def get_user_jobs(db: Session, usuario_id: int, skip: int = 0, limit: int = 50) -> List[dict]:
    jobs = (
        db.query(UploadJob)
        .options(joinedload(UploadJob.facturas))
        .filter(UploadJob.usuario_id == usuario_id)
        .order_by(UploadJob.fecha_creacion.desc())
        .offset(skip)
        .limit(limit)
        .all()
    )
    return [_build_job_dict(job) for job in jobs if job.facturas]


def get_user_job(db: Session, job_id: int, usuario_id: int) -> Optional[dict]:
    job = (
        db.query(UploadJob)
        .options(joinedload(UploadJob.facturas))
        .filter(UploadJob.id == job_id, UploadJob.usuario_id == usuario_id)
        .first()
    )
    if not job:
        return None
    result = _build_job_dict(job)
    result["facturas"] = [
        {
            "id": f.id,
            "nombre_archivo_original": f.nombre_archivo_original,
            "estado_procesamiento": f.estado_procesamiento,
            "tipo_operacion_para_usuario": f.tipo_operacion_para_usuario,
            "notas_error_validacion": f.notas_error_validacion,
        }
        for f in job.facturas
    ]
    return result
