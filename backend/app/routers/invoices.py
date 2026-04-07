import asyncio
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File, BackgroundTasks

from sqlalchemy.orm import Session
import uuid

from app.database import get_db
from app.models.user import User
from app.schemas.invoice import Invoice, InvoiceUpdate, InvoiceFilter
from app.core.dependencies import get_current_active_user
from app.core.config import settings
from datetime import date
from app.crud.invoice import (
    get_user_invoice, get_user_invoices, create_invoice,
    update_invoice, delete_invoice, count_user_invoices_in_period,
    find_duplicate_invoice, get_top_proveedores,
)
from app.models.invoice import EstadoProcesamiento, TipoOperacion
from app.crud.subscription import get_user_subscription, get_subscription_plan
from app.crud.job import create_job
from app.services.ai_service import process_invoice_async
from app.services.storage_service import upload_bytes, delete_object, get_presigned_url

router = APIRouter(prefix="/invoices", tags=["invoices"])

@router.get("/", response_model=List[Invoice])
async def read_invoices(
    mes_fiscal: Optional[int] = None,
    anio_fiscal: Optional[int] = None,
    estado_procesamiento: Optional[str] = None,
    tipo_operacion_para_usuario: Optional[str] = None,
    skip: int = 0,
    limit: int = 100,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """
    Obtiene las facturas del usuario con filtros opcionales.
    """
    filters = InvoiceFilter(
        mes_fiscal=mes_fiscal,
        anio_fiscal=anio_fiscal,
        estado_procesamiento=estado_procesamiento,
        tipo_operacion_para_usuario=tipo_operacion_para_usuario
    )
    
    invoices = get_user_invoices(db, current_user.id, filters, skip, limit)
    return invoices

@router.get("/top-proveedores")
async def read_top_proveedores(
    tipo_operacion: str = "compra",
    fecha_desde: Optional[date] = None,
    fecha_hasta: Optional[date] = None,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db),
):
    """
    Retorna los top 20 proveedores/clientes por monto total, filtrados por tipo y rango de fechas.
    """
    tipo_db = "Compra" if tipo_operacion.lower() == "compra" else "Venta"
    return get_top_proveedores(db, current_user.id, tipo_db, fecha_desde, fecha_hasta)


@router.get("/{invoice_id}", response_model=Invoice)
async def read_invoice(
    invoice_id: int,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """
    Obtiene una factura específica del usuario.
    """
    invoice = get_user_invoice(db, invoice_id, current_user.id)
    if not invoice:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Factura no encontrada",
        )
    return invoice

@router.get("/{invoice_id}/edit", response_model=Invoice)
async def get_invoice_for_edit(
    invoice_id: int,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """
    Obtiene una factura específica para edición, con los datos más recientes.
    """
    invoice = get_user_invoice(db, invoice_id, current_user.id)
    if not invoice:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Factura no encontrada",
        )
    return invoice

@router.post("/upload")
async def upload_invoices(
    background_tasks: BackgroundTasks,
    files: List[UploadFile] = File(...),
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """
    Carga una o más facturas y las procesa con IA.
    """
    # Verificar límite de facturas según plan de suscripción
    if current_user.plan_suscripcion_id:
        # Obtener plan de suscripción
        subscription = get_user_subscription(db, current_user.id)
        if subscription:
            plan = get_subscription_plan(db, subscription.plan_id)
            if plan and plan.limite_facturas_mes:
                # Contar facturas del mes actual
                from datetime import datetime
                current_month = datetime.now().month
                current_year = datetime.now().year
                
                invoices_count = count_user_invoices_in_period(db, current_user.id, current_year, current_month)
                
                # Verificar si excede el límite
                if invoices_count + len(files) > plan.limite_facturas_mes:
                    raise HTTPException(
                        status_code=status.HTTP_400_BAD_REQUEST,
                        detail=f"Ha excedido el límite de facturas para su plan ({plan.limite_facturas_mes} por mes)",
                    )
    
    # Crear job de carga
    job = create_job(db, current_user.id)

    # Procesar cada archivo
    created_invoices = []
    for file in files:
        # Verificar extensión
        ext = file.filename.split(".")[-1].lower()
        if ext not in settings.ALLOWED_EXTENSIONS:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Formato de archivo no soportado: {ext}. Formatos permitidos: {', '.join(settings.ALLOWED_EXTENSIONS)}",
            )

        # Leer bytes y subir a MinIO
        contents = await file.read()
        object_name = f"{uuid.uuid4()}.{ext}"
        upload_bytes(contents, object_name)

        # Crear registro en la base de datos con job_id (object_name como referencia)
        invoice = create_invoice(db, current_user.id, file.filename, object_name, job_id=job.id)
        created_invoices.append(invoice)

    user_ruc = current_user.ruc
    tasks = [(inv.id, inv.path_archivo_almacenado) for inv in created_invoices]

    async def process_all():
        loop = asyncio.get_event_loop()
        await asyncio.gather(*[
            loop.run_in_executor(None, process_invoice_async, inv_id, obj_name, user_ruc)
            for inv_id, obj_name in tasks
        ])

    background_tasks.add_task(process_all)

    return {
        "message": f"Se han cargado {len(created_invoices)} facturas y se están procesando",
        "invoice_ids": [inv.id for inv in created_invoices],
        "job_id": job.id,
    }

@router.put("/{invoice_id}", response_model=Invoice)
async def update_invoice_data(
    invoice_id: int,
    invoice_in: InvoiceUpdate,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """
    Actualiza los datos de una factura (corrección manual).
    """
    # Verificar que la factura exista y pertenezca al usuario
    invoice = get_user_invoice(db, invoice_id, current_user.id)
    if not invoice:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Factura no encontrada",
        )
    
    # Actualizar factura
    updated_invoice = update_invoice(db, invoice_id, invoice_in)
    
    # Determinar tipo de operación y estado
    if updated_invoice.ruc_emisor_extraido == current_user.ruc:
        updated_invoice.tipo_operacion_para_usuario = TipoOperacion.VENTA
        updated_invoice.estado_procesamiento = EstadoProcesamiento.PROCESADA_OK
        updated_invoice.notas_error_validacion = None
    elif updated_invoice.ruc_adquiriente_extraido == current_user.ruc:
        updated_invoice.tipo_operacion_para_usuario = TipoOperacion.COMPRA
        updated_invoice.estado_procesamiento = EstadoProcesamiento.PROCESADA_OK
        updated_invoice.notas_error_validacion = None
    else:
        updated_invoice.tipo_operacion_para_usuario = TipoOperacion.ERROR_RUC_NO_COINCIDE
        updated_invoice.estado_procesamiento = EstadoProcesamiento.ERROR_RUC_NO_COINCIDE
        updated_invoice.notas_error_validacion = "El RUC del usuario no coincide con el emisor ni el adquiriente"

    # Verificar duplicado solo cuando la factura queda en estado procesada_ok
    if (
        updated_invoice.estado_procesamiento == EstadoProcesamiento.PROCESADA_OK
        and updated_invoice.fecha_emision_extraida
        and updated_invoice.numero_factura_extraido
    ):
        duplicate = find_duplicate_invoice(
            db,
            user_id=current_user.id,
            ruc_emisor=updated_invoice.ruc_emisor_extraido,
            ruc_adquiriente=updated_invoice.ruc_adquiriente_extraido,
            fecha_emision=updated_invoice.fecha_emision_extraida,
            numero_factura=updated_invoice.numero_factura_extraido,
            exclude_invoice_id=invoice_id,
        )
        if duplicate:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail=f"Ya existe una factura con los mismos datos (ID #{duplicate.id})",
            )

    db.commit()
    db.refresh(updated_invoice)
    
    return updated_invoice

@router.delete("/{invoice_id}")
async def delete_invoice_endpoint(
    invoice_id: int,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """
    Elimina una factura.
    """
    # Verificar que la factura exista y pertenezca al usuario
    invoice = get_user_invoice(db, invoice_id, current_user.id)
    if not invoice:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Factura no encontrada",
        )
    
    # Eliminar objeto de MinIO
    try:
        delete_object(invoice.path_archivo_almacenado)
    except Exception:
        pass  # No bloquear si el objeto ya no existe
    
    # Eliminar registro de la base de datos
    delete_invoice(db, invoice_id)
    
    return {"message": "Factura eliminada correctamente"}

@router.get("/file/{invoice_id}")
async def get_invoice_file(
    invoice_id: int,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """
    Obtiene el archivo de una factura.
    """
    # Verificar que la factura exista y pertenezca al usuario
    invoice = get_user_invoice(db, invoice_id, current_user.id)
    if not invoice:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Factura no encontrada",
        )
    
    try:
        url = get_presigned_url(invoice.path_archivo_almacenado, expires_seconds=300)
    except Exception:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Archivo no encontrado en el almacenamiento",
        )

    return {"url": url}