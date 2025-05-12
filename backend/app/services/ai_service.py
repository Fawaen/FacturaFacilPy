import asyncio
from typing import Dict, Any, Optional, List
import logging
from datetime import datetime, date
import os
import json
from pydantic import BaseModel, Field
from google import genai

from app.core.config import settings

logger = logging.getLogger(__name__)

# Clase personalizada para serializar fechas en JSON
class DateTimeEncoder(json.JSONEncoder):
    def default(self, obj):
        if isinstance(obj, (date, datetime)):
            return obj.isoformat()
        return super().default(obj)

# Modelos para extracción estructurada con Gemini
class InvoiceItem(BaseModel):
    code: Optional[str] = Field(None, description="Item code")
    description: Optional[str] = Field(None, description="Item description")
    unit: Optional[str] = Field(None, description="Unit of measurement")
    quantity: Optional[float] = Field(None, description="Quantity billed")
    unit_price: Optional[float] = Field(None, description="Unit price")
    exempt_amount: Optional[float] = Field(None, description="Amount exempt from tax")
    tax_5_amount: Optional[float] = Field(None, description="Amount taxed at 5%")
    tax_10_amount: Optional[float] = Field(None, description="Amount taxed at 10%")

class InvoiceData(BaseModel):
    bill_number: Optional[str] = Field(None, description="The invoice number")
    company_name: Optional[str] = Field(None, description="Issuing company's full name")
    company_ruc: Optional[str] = Field(None, description="Tax ID or RUC of the company")
    company_address: Optional[str] = Field(None, description="Full address of the company")
    company_city: Optional[str] = Field(None, description="City and district of the company")
    company_phone: Optional[str] = Field(None, description="Company phone number")
    company_email: Optional[str] = Field(None, description="Company email address")
    company_activity: Optional[List[str]] = Field(None, description="Company's declared business activities")
    timbrado_number: Optional[str] = Field(None, description="Timbrado number of the document")
    timbrado_validity_start: Optional[str] = Field(None, description="Start date of timbrado validity (YYYY-MM-DD)")
    timbrado_validity_end: Optional[str] = Field(None, description="End date of timbrado validity (YYYY-MM-DD)")
    payment_method: Optional[str] = Field(None, description="How the bill was paid")
    currency: Optional[str] = Field(None, description="Currency used in the bill")
    issue_date: Optional[str] = Field(None, description="Date when the bill was issued (YYYY-MM-DD)")
    customer_name: Optional[str] = Field(None, description="Full name or business name of the customer")
    customer_document_number: Optional[str] = Field(None, description="Document or ID number of the customer")
    customer_address: Optional[str] = Field(None, description="Address of the customer")
    customer_city: Optional[str] = Field(None, description="City of the customer")
    customer_department: Optional[str] = Field(None, description="Department/region of the customer")
    items: Optional[List[InvoiceItem]] = Field(None, description="A list of items billed")
    subtotal: Optional[float] = Field(None, description="Subtotal before tax")
    total_tax_5: Optional[float] = Field(None, description="Total tax at 5%")
    total_tax_10: Optional[float] = Field(None, description="Total tax at 10%") 
    total_tax: Optional[float] = Field(None, description="Total tax of all taxes")
    total_amount: Optional[float] = Field(None, description="Total amount to pay")
    total_amount_text: Optional[str] = Field(None, description="Total amount in words")
    observations: Optional[str] = Field(None, description="Any additional notes or observations")

# Prompt para extracción de datos con Gemini
GEMINI_PROMPT = """
You are an intelligent document processing assistant. You will receive an image or PDF of a bill (invoice). Your task is to carefully extract all relevant information available on the document and return it in a valid JSON format.
If any value is missing or cannot be determined, set its value to null.
Return only the JSON object.
Be as precise as possible and preserve original values and formats where relevant.
"""

async def extract_invoice_data_with_gemini(file_path: str) -> Optional[Dict[str, Any]]:
    """
    Extrae datos de la factura utilizando Gemini.
    Para uso futuro cuando se implemente la integración.
    
    Args:
        file_path: Ruta al archivo de la factura
        
    Returns:
        Diccionario con los datos extraídos o None si hay un error
    """
    try:
        # Aquí iría la implementación real con Gemini
        # Este código está comentado para uso futuro cuando habilites la integración
        
        
        # Inicializar Gemini
        client = genai.Client(api_key=settings.GEMINI_API_KEY)
        
        # Subir el archivo a Gemini
        invoice_file = client.files.upload(file=file_path)
        
        # Generar contenido con Gemini
        response = client.models.generate_content(
            model="gemini-2.5-flash-preview-04-17",
            contents=[invoice_file, GEMINI_PROMPT],
            config={
                'response_mime_type': 'application/json',
                'response_schema': list[InvoiceData],
                'temperature': 0.0
            }
        )
        
        # Obtener resultados en formato estructurado
        extracted_data: list[InvoiceData] = response.parsed
        
        # Convertir a formato compatible con tu aplicación
        result = {
            "fecha_emision": extracted_data[0].issue_date,
            "timbrado": extracted_data[0].timbrado_number,
            "ruc_emisor": extracted_data[0].company_ruc,
            "nombre_emisor": extracted_data[0].company_name,
            "ruc_adquiriente": extracted_data[0].customer_document_number,
            "nombre_adquiriente": extracted_data[0].customer_name,
            "numero_factura": extracted_data[0].bill_number,
            "condicion_venta": extracted_data[0].payment_method,
            "tipo_comprobante": "Factura",  # Por defecto
            "monto_total": extracted_data[0].total_amount,
            "monto_iva_10": extracted_data[0].total_tax_10,
            "monto_iva_5": extracted_data[0].total_tax_5,
            "monto_exenta": sum(item.exempt_amount or 0 for item in extracted_data[0].items or [])
        }
        
        return result
        
        
        # Por ahora, devolvemos datos de ejemplo
        logger.info("Función extract_invoice_data_with_gemini llamada pero no implementada. Usando datos de ejemplo.")
        return await extract_invoice_data(file_path)
            
    except Exception as e:
        logger.exception(f"Error al procesar la factura con Gemini: {str(e)}")
        return None

async def process_invoice_async(invoice_id: int, file_path: str, user_ruc: str, db_session):
    """
    Procesa una factura de forma asíncrona.
    
    Args:
        invoice_id: ID de la factura
        file_path: Ruta al archivo de la factura
        user_ruc: RUC del usuario
        db_session: Sesión de base de datos
    """
    from app.crud.invoice import update_invoice_ai_data, get_invoice
    
    # Obtener la factura y actualizar su estado
    invoice = get_invoice(db_session, invoice_id)
    if not invoice:
        logger.error(f"Factura no encontrada: {invoice_id}")
        return
    
    invoice.estado_procesamiento = "procesando"
    db_session.commit()
    
    try:
        # Extraer datos fijos de ejemplo
        ai_data = await extract_invoice_data_with_gemini(file_path)
        
        if not ai_data:
            # Actualizar estado si hay error
            invoice.estado_procesamiento = "error_lectura"
            invoice.notas_error_validacion = "Error al procesar datos"
            db_session.commit()
            return
        
        # Actualizar factura con datos extraídos
        update_invoice_ai_data(db_session, invoice_id, ai_data, user_ruc)
        
    except Exception as e:
        logger.exception(f"Error en procesamiento asíncrono de factura {invoice_id}: {str(e)}")
        invoice.estado_procesamiento = "error_lectura"
        invoice.notas_error_validacion = f"Error interno: {str(e)}"
        db_session.commit()