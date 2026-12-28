from typing import Optional, Dict, Any
from datetime import date, datetime
from decimal import Decimal
from pydantic import BaseModel, validator

class InvoiceBase(BaseModel):
    fecha_emision_extraida: Optional[date] = None
    timbrado_extraido: Optional[str] = None
    ruc_emisor_extraido: Optional[str] = None
    nombre_emisor_extraido: Optional[str] = None
    ruc_adquiriente_extraido: Optional[str] = None
    nombre_adquiriente_extraido: Optional[str] = None
    numero_factura_extraido: Optional[str] = None
    condicion_venta_extraida: Optional[str] = None
    medio_pago_extraido: Optional[str] = None
    tipo_comprobante_extraido: Optional[str] = None
    monto_total_extraido: Optional[Decimal] = None
    monto_iva_10_extraido: Optional[Decimal] = None
    monto_iva_5_extraido: Optional[Decimal] = None
    monto_exenta_extraido: Optional[Decimal] = None

class InvoiceCreate(BaseModel):
    # Este esquema se usa solo para recibir los archivos
    pass

class InvoiceUpdate(InvoiceBase):
    notas_error_validacion: Optional[str] = None

class InvoiceInDB(InvoiceBase):
    id: int
    usuario_id: int
    nombre_archivo_original: str
    path_archivo_almacenado: str
    fecha_carga: datetime
    mes_fiscal: Optional[int] = None
    anio_fiscal: Optional[int] = None
    tipo_operacion_para_usuario: Optional[str] = None
    estado_procesamiento: str
    notas_error_validacion: Optional[str] = None
    datos_json_ia_original: Optional[Dict[str, Any]] = None

    class Config:
        orm_mode = True

class Invoice(InvoiceInDB):
    pass

class InvoiceFilter(BaseModel):
    mes_fiscal: Optional[int] = None
    anio_fiscal: Optional[int] = None
    estado_procesamiento: Optional[str] = None
    tipo_operacion_para_usuario: Optional[str] = None
