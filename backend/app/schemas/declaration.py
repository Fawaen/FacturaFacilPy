from typing import List, Optional
from datetime import date
from decimal import Decimal
from pydantic import BaseModel

class DeclarationSummary(BaseModel):
    mes_fiscal: int
    anio_fiscal: int
    total_facturas_compra: int
    total_facturas_venta: int
    total_monto_compras: Decimal
    total_monto_ventas: Decimal
    total_iva_10_compras: Decimal
    total_iva_10_ventas: Decimal
    total_iva_5_compras: Decimal
    total_iva_5_ventas: Decimal
    total_exenta_compras: Decimal
    total_exenta_ventas: Decimal

class DeclarationFilter(BaseModel):
    mes_fiscal: int
    anio_fiscal: int
