from typing import Optional, List
from datetime import datetime
from pydantic import BaseModel


class Job(BaseModel):
    id: int
    usuario_id: int
    fecha_creacion: datetime
    total_archivos: int
    exitosos: int
    fallidos: int
    estado: str

    class Config:
        orm_mode = True


class JobInvoiceResult(BaseModel):
    id: int
    nombre_archivo_original: Optional[str] = None
    estado_procesamiento: str
    tipo_operacion_para_usuario: Optional[str] = None
    notas_error_validacion: Optional[str] = None

    class Config:
        orm_mode = True


class JobDetail(Job):
    facturas: List[JobInvoiceResult] = []
