import os
import shutil
import asyncio
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File, Form, BackgroundTasks
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session
import uuid

from app.database import get_db
from app.models.user import User
from app.schemas.invoice import Invoice, InvoiceUpdate, InvoiceFilter
from app.core.dependencies import get_current_active_user
from app.core.config import settings
from app.crud.invoice import (
    get_user_invoice, get_user_invoices, create_invoice, 
    update_invoice, delete_invoice, count_user_invoices_in_period
)
from app.crud.subscription import get_user_subscription, get_subscription_plan
from app.services.ai_service import process_invoice_async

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
    
    # Crear directorio de uploads si no existe
    os.makedirs(settings.UPLOAD_DIR, exist_ok=True)
    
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
        
        # Generar nombre único para el archivo
        unique_filename = f"{uuid.uuid4()}.{ext}"
        file_path = os.path.join(settings.UPLOAD_DIR, unique_filename)
        
        # Guardar archivo
        with open(file_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
        
        # Crear registro en la base de datos
        invoice = create_invoice(db, current_user.id, file.filename, file_path)
        created_invoices.append(invoice)
        
        # Procesar con IA en segundo plano
        background_tasks.add_task(
            process_invoice_async,
            invoice.id,
            file_path,
            current_user.ruc,
            db
        )
    
    return {"message": f"Se han cargado {len(created_invoices)} facturas y se están procesando", "invoice_ids": [inv.id for inv in created_invoices]}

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
        updated_invoice.tipo_operacion_para_usuario = "Venta"
        updated_invoice.estado_procesamiento = "procesada_ok"
    elif updated_invoice.ruc_adquiriente_extraido == current_user.ruc:
        updated_invoice.tipo_operacion_para_usuario = "Compra"
        updated_invoice.estado_procesamiento = "procesada_ok"
    else:
        updated_invoice.tipo_operacion_para_usuario = "error_ruc_no_coincide"
        updated_invoice.estado_procesamiento = "error_ruc_no_coincide"
        updated_invoice.notas_error_validacion = "El RUC del usuario no coincide con el emisor ni el adquiriente"
    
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
    
    # Eliminar archivo físico si existe
    if os.path.exists(invoice.path_archivo_almacenado):
        os.remove(invoice.path_archivo_almacenado)
    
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
    
    # Verificar que el archivo exista
    if not os.path.exists(invoice.path_archivo_almacenado):
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Archivo no encontrado",
        )
    
    return FileResponse(
        invoice.path_archivo_almacenado,
        filename=invoice.nombre_archivo_original,
        media_type="application/octet-stream"
    )