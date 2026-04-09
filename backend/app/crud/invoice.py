from typing import List, Optional, Dict, Any
from sqlalchemy.orm import Session
from sqlalchemy import and_, extract, func
from datetime import date, datetime
import json

from app.models.invoice import Invoice
from app.models.invoice import EstadoProcesamiento, TipoOperacion
from app.schemas.invoice import InvoiceUpdate, InvoiceFilter

# Clase personalizada para serializar fechas en JSON
class DateTimeEncoder(json.JSONEncoder):
    def default(self, obj):
        if isinstance(obj, (date, datetime)):
            return obj.isoformat()
        return super().default(obj)

def get_invoice(db: Session, invoice_id: int) -> Optional[Invoice]:
    return db.query(Invoice).filter(Invoice.id == invoice_id).first()

def get_user_invoice(db: Session, invoice_id: int, user_id: int) -> Optional[Invoice]:
    return db.query(Invoice).filter(
        and_(Invoice.id == invoice_id, Invoice.usuario_id == user_id)
    ).first()

def get_user_invoices(
    db: Session, 
    user_id: int, 
    filters: Optional[InvoiceFilter] = None,
    skip: int = 0, 
    limit: int = 100
) -> List[Invoice]:
    query = db.query(Invoice).filter(Invoice.usuario_id == user_id)
    
    if filters:
        if filters.mes_fiscal is not None:
            query = query.filter(Invoice.mes_fiscal == filters.mes_fiscal)
        if filters.anio_fiscal is not None:
            query = query.filter(Invoice.anio_fiscal == filters.anio_fiscal)
        if filters.estado_procesamiento:
            query = query.filter(Invoice.estado_procesamiento == filters.estado_procesamiento)
        if filters.tipo_operacion_para_usuario:
            query = query.filter(Invoice.tipo_operacion_para_usuario == filters.tipo_operacion_para_usuario)
    
    return query.order_by(Invoice.fecha_carga.desc()).offset(skip).limit(limit).all()

def create_invoice(
    db: Session,
    user_id: int,
    file_name: str,
    file_path: str,
    job_id: Optional[int] = None,
) -> Invoice:
    db_invoice = Invoice(
        usuario_id=user_id,
        nombre_archivo_original=file_name,
        path_archivo_almacenado=file_path,
        estado_procesamiento=EstadoProcesamiento.PENDIENTE,
        job_id=job_id,
    )
    db.add(db_invoice)
    db.commit()
    db.refresh(db_invoice)
    return db_invoice

def update_invoice(
    db: Session, 
    invoice_id: int, 
    invoice_update: InvoiceUpdate
) -> Optional[Invoice]:
    db_invoice = get_invoice(db, invoice_id)
    if not db_invoice:
        return None
    
    update_data = invoice_update.dict(exclude_unset=True)
    for field, value in update_data.items():
        setattr(db_invoice, field, value)
    
    # Si se actualiza la fecha de emisión, actualizar mes y año fiscal
    if "fecha_emision_extraida" in update_data and update_data["fecha_emision_extraida"]:
        db_invoice.mes_fiscal = update_data["fecha_emision_extraida"].month
        db_invoice.anio_fiscal = update_data["fecha_emision_extraida"].year
    
    db.commit()
    db.refresh(db_invoice)
    return db_invoice

def update_invoice_ai_data(
    db: Session, 
    invoice_id: int, 
    ai_data: Dict[str, Any],
    user_ruc: str
) -> Optional[Invoice]:
    db_invoice = get_invoice(db, invoice_id)
    if not db_invoice:
        return None
    
    # Serializar los datos de la IA a JSON para almacenar en la base de datos
    # Usando nuestro encoder personalizado para manejar fechas
    serialized_data = json.dumps(ai_data, cls=DateTimeEncoder)
    db_invoice.datos_json_ia_original = json.loads(serialized_data)
    
    # Extraer datos específicos
    fecha_emision = ai_data.get("fecha_emision")
    if fecha_emision:
        # Si la fecha es un string ISO, la convertimos a date
        if isinstance(fecha_emision, str):
            try:
                fecha_obj = datetime.fromisoformat(fecha_emision).date()
                db_invoice.fecha_emision_extraida = fecha_obj
                db_invoice.mes_fiscal = fecha_obj.month
                db_invoice.anio_fiscal = fecha_obj.year
            except ValueError:
                # Si no se puede convertir, dejamos la fecha como None
                db_invoice.fecha_emision_extraida = None
        else:
            # Si ya es un objeto date
            db_invoice.fecha_emision_extraida = fecha_emision
            db_invoice.mes_fiscal = fecha_emision.month
            db_invoice.anio_fiscal = fecha_emision.year
    
    # ai_data['ruc_adquiriente'] = user_ruc
    
    db_invoice.timbrado_extraido = ai_data.get("timbrado")
    db_invoice.ruc_emisor_extraido = ai_data.get("ruc_emisor")
    db_invoice.nombre_emisor_extraido = ai_data.get("nombre_emisor")
    db_invoice.ruc_adquiriente_extraido = ai_data.get("ruc_adquiriente")
    db_invoice.nombre_adquiriente_extraido = ai_data.get("nombre_adquiriente")
    db_invoice.numero_factura_extraido = ai_data.get("numero_factura")
    db_invoice.condicion_venta_extraida = ai_data.get("condicion_venta")
    db_invoice.medio_pago_extraido = ai_data.get("medio_pago")
    db_invoice.tipo_comprobante_extraido = ai_data.get("tipo_comprobante")


    db_invoice.monto_total_extraido = ai_data.get("monto_total") or 0
    db_invoice.monto_iva_10_extraido = ai_data.get("monto_iva_10") or 0
    db_invoice.monto_iva_5_extraido = ai_data.get("monto_iva_5") or 0
    db_invoice.monto_exenta_extraido = ai_data.get("monto_exenta") or 0
    
    # Verificar duplicado antes de asignar estado (aplica a cualquier resultado)
    if (
        db_invoice.ruc_emisor_extraido
        and db_invoice.ruc_adquiriente_extraido
        and db_invoice.fecha_emision_extraida
        and db_invoice.numero_factura_extraido
    ):
        duplicate = find_duplicate_invoice(
            db,
            user_id=db_invoice.usuario_id,
            ruc_emisor=db_invoice.ruc_emisor_extraido,
            ruc_adquiriente=db_invoice.ruc_adquiriente_extraido,
            fecha_emision=db_invoice.fecha_emision_extraida,
            numero_factura=db_invoice.numero_factura_extraido,
            exclude_invoice_id=invoice_id,
        )
        if duplicate:
            db_invoice.estado_procesamiento = EstadoProcesamiento.ERROR_DUPLICADO
            db_invoice.notas_error_validacion = "Factura duplicada"
            db.commit()
            db.refresh(db_invoice)
            return db_invoice

    # Determinar tipo de operación y estado
    if not db_invoice.ruc_emisor_extraido or not db_invoice.ruc_adquiriente_extraido:
        db_invoice.estado_procesamiento = EstadoProcesamiento.ERROR_LECTURA
        db_invoice.notas_error_validacion = "No se pudo extraer RUC emisor o adquiriente"
    elif db_invoice.ruc_emisor_extraido == user_ruc:
        db_invoice.tipo_operacion_para_usuario = TipoOperacion.VENTA
        db_invoice.estado_procesamiento = EstadoProcesamiento.PROCESADA_OK
        db_invoice.notas_error_validacion = None
    elif db_invoice.ruc_adquiriente_extraido == user_ruc:
        db_invoice.tipo_operacion_para_usuario = TipoOperacion.COMPRA
        db_invoice.estado_procesamiento = EstadoProcesamiento.PROCESADA_OK
        db_invoice.notas_error_validacion = None
    else:
        db_invoice.tipo_operacion_para_usuario = TipoOperacion.ERROR_RUC_NO_COINCIDE
        db_invoice.estado_procesamiento = EstadoProcesamiento.ERROR_RUC_NO_COINCIDE
        db_invoice.notas_error_validacion = "El RUC del usuario no coincide con el emisor ni el adquiriente"
    
    db.commit()
    db.refresh(db_invoice)
    return db_invoice

def delete_invoice(db: Session, invoice_id: int) -> bool:
    db_invoice = get_invoice(db, invoice_id)
    if not db_invoice:
        return False
    
    db.delete(db_invoice)
    db.commit()
    return True

def get_invoices_by_period(
    db: Session, 
    user_id: int, 
    year: int, 
    month: int,
    tipo_operacion: Optional[str] = None
) -> List[Invoice]:
    query = db.query(Invoice).filter(
        and_(
            Invoice.usuario_id == user_id,
            Invoice.anio_fiscal == year,
            Invoice.mes_fiscal == month,
            Invoice.estado_procesamiento == EstadoProcesamiento.PROCESADA_OK,
        )
    )
    
    if tipo_operacion:
        query = query.filter(Invoice.tipo_operacion_para_usuario == tipo_operacion)
    
    return query.all()

def find_duplicate_invoice(
    db: Session,
    user_id: int,
    ruc_emisor: str,
    ruc_adquiriente: str,
    fecha_emision: date,
    numero_factura: str,
    exclude_invoice_id: Optional[int] = None,
) -> Optional[Invoice]:
    """
    Busca una factura existente con la misma combinación de
    emisor + adquiriente + fecha de emisión + número de factura,
    en estado procesada_ok o error_ruc_no_coincide.
    Retorna la factura duplicada encontrada, o None.
    """
    query = db.query(Invoice).filter(
        and_(
            Invoice.usuario_id == user_id,
            Invoice.ruc_emisor_extraido == ruc_emisor,
            Invoice.ruc_adquiriente_extraido == ruc_adquiriente,
            Invoice.fecha_emision_extraida == fecha_emision,
            Invoice.numero_factura_extraido == numero_factura,
            Invoice.estado_procesamiento.in_([
                EstadoProcesamiento.PROCESADA_OK,
                EstadoProcesamiento.ERROR_RUC_NO_COINCIDE,
            ]),
        )
    )
    if exclude_invoice_id is not None:
        query = query.filter(Invoice.id != exclude_invoice_id)
    return query.first()


def get_top_proveedores(
    db: Session,
    user_id: int,
    tipo_operacion: str,  # "COMPRA" or "VENTA"
    fecha_desde: Optional[date] = None,
    fecha_hasta: Optional[date] = None,
    limit: int = 20,
) -> List[Dict[str, Any]]:
    name_col = (
        Invoice.nombre_emisor_extraido
        if tipo_operacion == "COMPRA"
        else Invoice.nombre_adquiriente_extraido
    )

    query = db.query(
        name_col.label("proveedor"),
        func.sum(Invoice.monto_total_extraido).label("total"),
        func.count(Invoice.id).label("count"),
    ).filter(
        Invoice.usuario_id == user_id,
        Invoice.estado_procesamiento == EstadoProcesamiento.PROCESADA_OK,
        Invoice.tipo_operacion_para_usuario == tipo_operacion,
        name_col.isnot(None),
    )

    if fecha_desde:
        query = query.filter(Invoice.fecha_emision_extraida >= fecha_desde)
    if fecha_hasta:
        query = query.filter(Invoice.fecha_emision_extraida <= fecha_hasta)

    results = (
        query.group_by(name_col)
        .order_by(func.sum(Invoice.monto_total_extraido).desc())
        .limit(limit)
        .all()
    )

    return [
        {"proveedor": r.proveedor, "total": float(r.total or 0), "count": r.count}
        for r in results
    ]


def count_user_invoices_in_period(
    db: Session, 
    user_id: int, 
    year: int, 
    month: int
) -> int:
    return db.query(Invoice).filter(
        and_(
            Invoice.usuario_id == user_id,
            extract('year', Invoice.fecha_carga) == year,
            extract('month', Invoice.fecha_carga) == month
        )
    ).count()
