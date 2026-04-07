import os
from typing import List, Dict, Any
import openpyxl
from openpyxl.styles import Font, Alignment, Border, Side
from openpyxl.utils import get_column_letter
from datetime import datetime

from app.models.invoice import Invoice

def generate_excel_for_period(invoices_compra: List[Invoice], invoices_venta: List[Invoice], year: int, month: int) -> str:
    """
    Genera un archivo Excel con los datos de las facturas para un período fiscal.
    
    Args:
        invoices_compra: Lista de facturas de compra
        invoices_venta: Lista de facturas de venta
        year: Año fiscal
        month: Mes fiscal
        
    Returns:
        Ruta al archivo Excel generado
    """
    # Crear un nuevo libro de Excel
    wb = openpyxl.Workbook()
    
    # Configurar estilos
    header_font = Font(bold=True)
    centered_alignment = Alignment(horizontal='center', vertical='center')
    border = Border(
        left=Side(style='thin'),
        right=Side(style='thin'),
        top=Side(style='thin'),
        bottom=Side(style='thin')
    )
    
    # Crear hoja para compras
    ws_compras = wb.active
    ws_compras.title = "Compras"
    
    # Encabezados para compras
    headers_compras = [
        "Fecha", "RUC Proveedor", "Nombre Proveedor", "Timbrado",
        "Nº Factura", "Condición", "Medio pago", "Total", "Gravado 10%",
        "IVA 10%", "Gravado 5%", "IVA 5%", "Exenta",
    ]
    
    for col_num, header in enumerate(headers_compras, 1):
        cell = ws_compras.cell(row=1, column=col_num)
        cell.value = header
        cell.font = header_font
        cell.alignment = centered_alignment
        cell.border = border
        ws_compras.column_dimensions[get_column_letter(col_num)].width = 15
    
    # Datos de compras
    for row_num, invoice in enumerate(invoices_compra, 2):
        ws_compras.cell(row=row_num, column=1).value = invoice.fecha_emision_extraida
        ws_compras.cell(row=row_num, column=2).value = invoice.ruc_emisor_extraido
        ws_compras.cell(row=row_num, column=3).value = invoice.nombre_emisor_extraido
        ws_compras.cell(row=row_num, column=4).value = invoice.timbrado_extraido
        ws_compras.cell(row=row_num, column=5).value = invoice.numero_factura_extraido
        ws_compras.cell(row=row_num, column=6).value = invoice.condicion_venta_extraida
        ws_compras.cell(row=row_num, column=7).value = invoice.medio_pago_extraido
        ws_compras.cell(row=row_num, column=8).value = float(invoice.monto_total_extraido) if invoice.monto_total_extraido else 0

        # Calcular gravado 10% (monto IVA * 10)
        iva_10 = float(invoice.monto_iva_10_extraido) if invoice.monto_iva_10_extraido else 0
        ws_compras.cell(row=row_num, column=9).value = iva_10 * 10
        ws_compras.cell(row=row_num, column=10).value = iva_10

        # Calcular gravado 5% (monto IVA * 20)
        iva_5 = float(invoice.monto_iva_5_extraido) if invoice.monto_iva_5_extraido else 0
        ws_compras.cell(row=row_num, column=11).value = iva_5 * 20
        ws_compras.cell(row=row_num, column=12).value = iva_5

        ws_compras.cell(row=row_num, column=13).value = float(invoice.monto_exenta_extraido) if invoice.monto_exenta_extraido else 0

        # Aplicar bordes a todas las celdas
        for col_num in range(1, 14):
            ws_compras.cell(row=row_num, column=col_num).border = border
    
    # Crear hoja para ventas
    ws_ventas = wb.create_sheet(title="Ventas")
    
    # Encabezados para ventas (similares a compras)
    headers_ventas = [
        "Fecha", "RUC Cliente", "Nombre Cliente", "Timbrado",
        "Nº Factura", "Condición", "Medio pago", "Total", "Gravado 10%",
        "IVA 10%", "Gravado 5%", "IVA 5%", "Exenta",
    ]
    
    for col_num, header in enumerate(headers_ventas, 1):
        cell = ws_ventas.cell(row=1, column=col_num)
        cell.value = header
        cell.font = header_font
        cell.alignment = centered_alignment
        cell.border = border
        ws_ventas.column_dimensions[get_column_letter(col_num)].width = 15
    
    # Datos de ventas
    for row_num, invoice in enumerate(invoices_venta, 2):
        ws_ventas.cell(row=row_num, column=1).value = invoice.fecha_emision_extraida
        ws_ventas.cell(row=row_num, column=2).value = invoice.ruc_adquiriente_extraido
        ws_ventas.cell(row=row_num, column=3).value = invoice.nombre_adquiriente_extraido
        ws_ventas.cell(row=row_num, column=4).value = invoice.timbrado_extraido
        ws_ventas.cell(row=row_num, column=5).value = invoice.numero_factura_extraido
        ws_ventas.cell(row=row_num, column=6).value = invoice.condicion_venta_extraida
        ws_ventas.cell(row=row_num, column=7).value = invoice.medio_pago_extraido
        ws_ventas.cell(row=row_num, column=8).value = float(invoice.monto_total_extraido) if invoice.monto_total_extraido else 0

        # Calcular gravado 10% (monto IVA * 10)
        iva_10 = float(invoice.monto_iva_10_extraido) if invoice.monto_iva_10_extraido else 0
        ws_ventas.cell(row=row_num, column=9).value = iva_10 * 10
        ws_ventas.cell(row=row_num, column=10).value = iva_10

        # Calcular gravado 5% (monto IVA * 20)
        iva_5 = float(invoice.monto_iva_5_extraido) if invoice.monto_iva_5_extraido else 0
        ws_ventas.cell(row=row_num, column=11).value = iva_5 * 20
        ws_ventas.cell(row=row_num, column=12).value = iva_5

        ws_ventas.cell(row=row_num, column=13).value = float(invoice.monto_exenta_extraido) if invoice.monto_exenta_extraido else 0

        # Aplicar bordes a todas las celdas
        for col_num in range(1, 14):
            ws_ventas.cell(row=row_num, column=col_num).border = border
    
    # Crear hoja de resumen
    ws_resumen = wb.create_sheet(title="Resumen")
    
    # Encabezados para resumen
    headers_resumen = ["Concepto", "Compras", "Ventas", "Diferencia"]
    for col_num, header in enumerate(headers_resumen, 1):
        cell = ws_resumen.cell(row=1, column=col_num)
        cell.value = header
        cell.font = header_font
        cell.alignment = centered_alignment
        cell.border = border
        ws_resumen.column_dimensions[get_column_letter(col_num)].width = 20
    
    # Conceptos para el resumen
    conceptos = [
        "Total Facturas", 
        "Monto Total", 
        "IVA 10%", 
        "IVA 5%", 
        "Exentas"
    ]
    
    # Calcular totales para compras
    total_compras = sum(float(inv.monto_total_extraido) if inv.monto_total_extraido else 0 for inv in invoices_compra)
    total_iva_10_compras = sum(float(inv.monto_iva_10_extraido) if inv.monto_iva_10_extraido else 0 for inv in invoices_compra)
    total_iva_5_compras = sum(float(inv.monto_iva_5_extraido) if inv.monto_iva_5_extraido else 0 for inv in invoices_compra)
    total_exenta_compras = sum(float(inv.monto_exenta_extraido) if inv.monto_exenta_extraido else 0 for inv in invoices_compra)
    
    # Calcular totales para ventas
    total_ventas = sum(float(inv.monto_total_extraido) if inv.monto_total_extraido else 0 for inv in invoices_venta)
    total_iva_10_ventas = sum(float(inv.monto_iva_10_extraido) if inv.monto_iva_10_extraido else 0 for inv in invoices_venta)
    total_iva_5_ventas = sum(float(inv.monto_iva_5_extraido) if inv.monto_iva_5_extraido else 0 for inv in invoices_venta)
    total_exenta_ventas = sum(float(inv.monto_exenta_extraido) if inv.monto_exenta_extraido else 0 for inv in invoices_venta)
    
    # Valores para el resumen
    valores = [
        [len(invoices_compra), len(invoices_venta), len(invoices_venta) - len(invoices_compra)],
        [total_compras, total_ventas, total_ventas - total_compras],
        [total_iva_10_compras, total_iva_10_ventas, total_iva_10_ventas - total_iva_10_compras],
        [total_iva_5_compras, total_iva_5_ventas, total_iva_5_ventas - total_iva_5_compras],
        [total_exenta_compras, total_exenta_ventas, total_exenta_ventas - total_exenta_compras]
    ]
    
    # Llenar datos del resumen
    for row_num, concepto in enumerate(conceptos, 2):
        ws_resumen.cell(row=row_num, column=1).value = concepto
        for col_num in range(1, 5):
            cell = ws_resumen.cell(row=row_num, column=col_num)
            if col_num > 1:
                cell.value = valores[row_num-2][col_num-2]
            cell.border = border
    
    # Crear directorio para archivos temporales si no existe
    os.makedirs("static/temp", exist_ok=True)
    
    # Guardar el archivo
    timestamp = datetime.now().strftime("%Y%m%d%H%M%S")
    file_path = f"static/temp/declaracion_{year}_{month:02d}_{timestamp}.xlsx"
    wb.save(file_path)
    
    return file_path

def calculate_declaration_summary(invoices_compra: List[Invoice], invoices_venta: List[Invoice], year: int, month: int) -> Dict[str, Any]:
    """
    Calcula un resumen de la declaración para un período fiscal.
    
    Args:
        invoices_compra: Lista de facturas de compra
        invoices_venta: Lista de facturas de venta
        year: Año fiscal
        month: Mes fiscal
        
    Returns:
        Diccionario con el resumen de la declaración
    """
    # Calcular totales para compras
    total_compras = sum(float(inv.monto_total_extraido) if inv.monto_total_extraido else 0 for inv in invoices_compra)
    total_iva_10_compras = sum(float(inv.monto_iva_10_extraido) if inv.monto_iva_10_extraido else 0 for inv in invoices_compra)
    total_iva_5_compras = sum(float(inv.monto_iva_5_extraido) if inv.monto_iva_5_extraido else 0 for inv in invoices_compra)
    total_exenta_compras = sum(float(inv.monto_exenta_extraido) if inv.monto_exenta_extraido else 0 for inv in invoices_compra)
    
    # Calcular totales para ventas
    total_ventas = sum(float(inv.monto_total_extraido) if inv.monto_total_extraido else 0 for inv in invoices_venta)
    total_iva_10_ventas = sum(float(inv.monto_iva_10_extraido) if inv.monto_iva_10_extraido else 0 for inv in invoices_venta)
    total_iva_5_ventas = sum(float(inv.monto_iva_5_extraido) if inv.monto_iva_5_extraido else 0 for inv in invoices_venta)
    total_exenta_ventas = sum(float(inv.monto_exenta_extraido) if inv.monto_exenta_extraido else 0 for inv in invoices_venta)
    
    return {
        "mes_fiscal": month,
        "anio_fiscal": year,
        "total_facturas_compra": len(invoices_compra),
        "total_facturas_venta": len(invoices_venta),
        "total_monto_compras": total_compras,
        "total_monto_ventas": total_ventas,
        "total_iva_10_compras": total_iva_10_compras,
        "total_iva_10_ventas": total_iva_10_ventas,
        "total_iva_5_compras": total_iva_5_compras,
        "total_iva_5_ventas": total_iva_5_ventas,
        "total_exenta_compras": total_exenta_compras,
        "total_exenta_ventas": total_exenta_ventas
    }
