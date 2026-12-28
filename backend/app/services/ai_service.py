import os
import logging
from enum import Enum
from typing import Dict, Any, Optional, List
from pydantic import BaseModel, Field
from google import genai
from fastapi_taskflow import task_log
from app.core.config import settings
from app.core.task_manager import task_manager
from app.models.invoice import EstadoProcesamiento

logger = logging.getLogger(__name__)


class SaleCondition(str, Enum):
    """Condición de venta (plazo): contado o crédito."""

    CONTADO = "Contado"
    CREDITO = "Crédito"


class PaymentMeans(str, Enum):
    """Medio o instrumento con el que se pagó, si la factura lo indica."""

    EFECTIVO = "Efectivo"
    TARJETA = "Tarjeta"
    CHEQUE = "Cheque"
    TRANSFERENCIA = "Transferencia"
    OTRO = "Otro"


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
    es_factura: Optional[bool] = Field(None, description="True if the document is a valid Paraguayan invoice, False if it is any other type of document (photo, receipt, ID, etc.)")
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
    sale_condition: Optional[SaleCondition] = Field(None,description="Sale terms: Contado (paid at once) or Crédito (credit); null if not stated")
    payment_means: Optional[PaymentMeans] = Field(None, description="How payment was made if the document states it (cash, card, cheque, transfer); null if not stated or only condición de venta appears")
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


INVOICE_PROMPT = """
You are an intelligent document processing assistant. You will receive an image or PDF of a document.

First, determine if the document is a valid Paraguayan invoice (factura paraguaya). Set the field "es_factura" to true only if it is a Paraguayan tax invoice. If it is a photo, ID, receipt, ticket, or any other document that is NOT a Paraguayan invoice, set "es_factura" to false and leave all other fields as null.

If it IS a Paraguayan invoice, carefully extract all relevant information and return it in the JSON format.
If any value is missing or cannot be determined, set its value to null.
Be as precise as possible and preserve original values and formats where relevant.
"""

def extract_invoice_data(file_path: str) -> Optional[Dict[str, Any]]:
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
            model=settings.AI_MODEL,
            contents=[invoice_file, INVOICE_PROMPT],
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
            "es_factura": extracted_data[0].es_factura if extracted_data[0].es_factura is not None else True,
            "fecha_emision": extracted_data[0].issue_date,
            "timbrado": extracted_data[0].timbrado_number,
            "ruc_emisor": extracted_data[0].company_ruc,
            "nombre_emisor": extracted_data[0].company_name,
            "ruc_adquiriente": extracted_data[0].customer_document_number,
            "nombre_adquiriente": extracted_data[0].customer_name,
            "numero_factura": extracted_data[0].bill_number,
            "condicion_venta": (extracted_data[0].sale_condition.value if extracted_data[0].sale_condition else None),
            "medio_pago": (extracted_data[0].payment_means.value if extracted_data[0].payment_means else None),
            "tipo_comprobante": "Factura",  # Por defecto
            "monto_total": extracted_data[0].total_amount,
            "monto_iva_10": extracted_data[0].total_tax_10,
            "monto_iva_5": extracted_data[0].total_tax_5,
            "monto_exenta": sum(item.exempt_amount or 0 for item in extracted_data[0].items or [])
        }
        
        return result

    except Exception as e:
        logger.exception(f"Error al procesar la factura con Gemini: {str(e)}")
        return None


@task_manager.task(retries=3, delay=2.0, backoff=2.0)
def process_invoice_async(invoice_id: int, minio_key: str, user_ruc: str):
    """
    Procesa una factura en segundo plano con reintentos automáticos en caso de fallo de Gemini.
    Crea su propia sesión de base de datos para ser seguro en entornos multi-hilo.
    """
    from app.crud.invoice import update_invoice_ai_data, get_invoice
    from app.services.storage_service import download_to_temp
    from app.database import SessionLocal

    db = SessionLocal()
    try:
        invoice = get_invoice(db, invoice_id)
        if not invoice:
            logger.error(f"Factura no encontrada: {invoice_id}")
            return

        invoice.estado_procesamiento = EstadoProcesamiento.PROCESANDO
        invoice.notas_error_validacion = None
        db.commit()

        tmp_path = None
        try:
            tmp_path = download_to_temp(minio_key)
            task_log(f"Archivo descargado, enviando a Gemini (factura {invoice_id})")
            ai_data = extract_invoice_data(tmp_path)
        finally:
            if tmp_path:
                try:
                    os.unlink(tmp_path)
                except OSError:
                    pass

        if ai_data is None:
            # Raise so taskflow retries; on the last attempt the exception propagates
            # and the invoice is left in PROCESANDO — we catch it below via re-raise path
            raise RuntimeError(f"Gemini no devolvió datos para la factura {invoice_id}")

        if not ai_data.get("es_factura", True):
            invoice.estado_procesamiento = EstadoProcesamiento.NO_ES_FACTURA
            invoice.notas_error_validacion = "El documento no es una factura paraguaya"
            db.commit()
            return

        task_log(f"Datos extraídos correctamente para factura {invoice_id}")
        update_invoice_ai_data(db, invoice_id, ai_data, user_ruc)

    except Exception as e:
        logger.exception(f"Error procesando factura {invoice_id}: {e}")
        if invoice:
            invoice.estado_procesamiento = EstadoProcesamiento.ERROR_LECTURA
            invoice.notas_error_validacion = "Error interno"
            db.commit()
        raise  # re-raise para que taskflow aplique el reintento
    finally:
        db.close()