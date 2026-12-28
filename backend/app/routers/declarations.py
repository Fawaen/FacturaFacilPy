from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.user import User
from app.schemas.declaration import DeclarationSummary, DeclarationFilter
from app.core.dependencies import get_current_active_user
from app.crud.invoice import get_invoices_by_period
from app.models.invoice import TipoOperacion
from app.services.excel_service import generate_excel_for_period, calculate_declaration_summary

router = APIRouter(prefix="/declarations", tags=["declarations"])

@router.get("/{year}/{month}/summary", response_model=DeclarationSummary)
async def get_declaration_summary(
    year: int,
    month: int,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """
    Obtiene un resumen de la declaración para un período fiscal.
    """
    # Validar mes y año
    if month < 1 or month > 12:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Mes inválido",
        )
    
    # Obtener facturas del período
    invoices_compra = get_invoices_by_period(db, current_user.id, year, month, TipoOperacion.COMPRA)
    invoices_venta = get_invoices_by_period(db, current_user.id, year, month, TipoOperacion.VENTA)
    
    # Calcular resumen
    summary = calculate_declaration_summary(invoices_compra, invoices_venta, year, month)
    
    return summary

@router.get("/{year}/{month}/excel")
async def get_declaration_excel(
    year: int,
    month: int,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """
    Genera y descarga un archivo Excel con la declaración para un período fiscal.
    """
    # Validar mes y año
    if month < 1 or month > 12:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Mes inválido",
        )
    
    # Obtener facturas del período
    invoices_compra = get_invoices_by_period(db, current_user.id, year, month, TipoOperacion.COMPRA)
    invoices_venta = get_invoices_by_period(db, current_user.id, year, month, TipoOperacion.VENTA)

    if not invoices_compra and not invoices_venta:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"No hay facturas para el período {month:02d}/{year}",
        )

    # Generar Excel
    excel_path = generate_excel_for_period(invoices_compra, invoices_venta, year, month)
    
    return FileResponse(
        excel_path,
        filename=f"declaracion_iva_{year}_{month:02d}.xlsx",
        media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    )
