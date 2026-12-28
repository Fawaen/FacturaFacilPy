from sqlalchemy import Boolean, Column, Integer, String, DateTime, Date, ForeignKey, Numeric, Text
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from enum import Enum
from app.database import Base


class EstadoProcesamiento(str, Enum):
    PENDIENTE              = "pendiente"
    PROCESANDO             = "procesando"
    PROCESADA_OK           = "procesada_ok"
    ERROR_LECTURA          = "error_lectura"
    ERROR_RUC_NO_COINCIDE  = "error_ruc_no_coincide"
    REQUIERE_REVISION      = "requiere_revision_manual"
    NO_ES_FACTURA          = "no_es_factura"
    ERROR_DUPLICADO        = "error_duplicado"


class TipoOperacion(str, Enum):
    COMPRA                = "COMPRA"
    VENTA                 = "VENTA"
    ERROR_RUC_NO_COINCIDE = "ERROR_RUC_NO_COINCIDE"


class Invoice(Base):
    __tablename__ = "facturas"

    id = Column(Integer, primary_key=True, index=True)
    usuario_id = Column(Integer, ForeignKey("usuarios.id"), nullable=False)
    nombre_archivo_original = Column(String)
    path_archivo_almacenado = Column(String, unique=True, nullable=False)
    fecha_carga = Column(DateTime(timezone=True), server_default=func.now())
    fecha_emision_extraida = Column(Date, nullable=True)
    mes_fiscal = Column(Integer, nullable=True)
    anio_fiscal = Column(Integer, nullable=True)
    timbrado_extraido = Column(String, nullable=True)
    ruc_emisor_extraido = Column(String, nullable=True)
    nombre_emisor_extraido = Column(String, nullable=True)
    ruc_adquiriente_extraido = Column(String, nullable=True)
    nombre_adquiriente_extraido = Column(String, nullable=True)
    numero_factura_extraido = Column(String, nullable=True)
    condicion_venta_extraida = Column(String, nullable=True)
    medio_pago_extraido = Column(String, nullable=True)
    tipo_comprobante_extraido = Column(String, nullable=True)
    monto_total_extraido = Column(Numeric, nullable=True)
    monto_iva_10_extraido = Column(Numeric, nullable=True)
    monto_iva_5_extraido = Column(Numeric, nullable=True)
    monto_exenta_extraido = Column(Numeric, nullable=True)
    tipo_operacion_para_usuario = Column(String, nullable=True)
    datos_json_ia_original = Column(JSONB, nullable=True)
    estado_procesamiento = Column(String, default=EstadoProcesamiento.PENDIENTE)
    notas_error_validacion = Column(Text, nullable=True)
    job_id = Column(Integer, ForeignKey("upload_jobs.id"), nullable=True)

    # Relationships
    usuario = relationship("User", back_populates="facturas")
    job = relationship("UploadJob", back_populates="facturas")
