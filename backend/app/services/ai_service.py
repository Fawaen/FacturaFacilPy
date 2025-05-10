import asyncio
from typing import Dict, Any, Optional
import logging
from datetime import datetime, date
import os
import json

# Comentamos estas importaciones para usarlas más tarde
# import base64
# from google.generativeai import GenerativeModel
# import google.generativeai as genai

from app.core.config import settings

logger = logging.getLogger(__name__)

# Clase personalizada para serializar fechas en JSON
class DateTimeEncoder(json.JSONEncoder):
    def default(self, obj):
        if isinstance(obj, (date, datetime)):
            return obj.isoformat()
        return super().default(obj)

# Comentamos esta función para usarla más tarde
# def get_gemini_client():
#     if not settings.GEMINI_API_KEY:
#         logger.error("No se ha configurado GEMINI_API_KEY")
#         return None
#     
#     genai.configure(api_key=settings.GEMINI_API_KEY)
#     return genai

async def extract_invoice_data(file_path: str) -> Optional[Dict[str, Any]]:
    """
    Devuelve datos de ejemplo fijos para desarrollo.
    Más tarde, esta función implementará la extracción real usando Gemini.
    
    Args:
        file_path: Ruta al archivo de la factura
        
    Returns:
        Diccionario con los datos extraídos de ejemplo
    """
    try:
        # Devolvemos datos de ejemplo fijos para desarrollo
        data = {
            "fecha_emision": "2023-05-10",
            "timbrado": "12345678",
            "ruc_emisor": "80012345-6",
            "nombre_emisor": "Empresa Ejemplo S.A.",
            "ruc_adquiriente": "4999822-6",
            "nombre_adquiriente": "Fabrizio Wasmosy",
            "numero_factura": "001-001-0012345",
            "condicion_venta": "Contado",
            "tipo_comprobante": "Factura",
            "monto_total": 1100000,
            "monto_iva_10": 100000,
            "monto_iva_5": 0,
            "monto_exenta": 0
        }
        
        # Procesar fechas y valores numéricos
        if "fecha_emision" in data and data["fecha_emision"]:
            try:
                # Convertimos el string a objeto date para procesar
                fecha_obj = datetime.strptime(data["fecha_emision"], "%Y-%m-%d").date()
                # Lo guardamos como string en el formato ISO para evitar problemas de serialización
                data["fecha_emision"] = fecha_obj.isoformat()
            except ValueError:
                logger.warning(f"Formato de fecha inválido: {data['fecha_emision']}")
                data["fecha_emision"] = None
        
        # Convertir valores monetarios a float
        for field in ["monto_total", "monto_iva_10", "monto_iva_5", "monto_exenta"]:
            if field in data and data[field] is not None:
                try:
                    data[field] = float(data[field])
                except (ValueError, TypeError):
                    logger.warning(f"Valor monetario inválido para {field}: {data[field]}")
                    data[field] = None
        
        # Loguear que estamos usando datos de ejemplo
        logger.info("Usando datos de ejemplo fijos para la factura. La integración con Gemini se implementará más tarde.")
        return data
            
    except Exception as e:
        logger.exception(f"Error al procesar la factura: {str(e)}")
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
        ai_data = await extract_invoice_data(file_path)
        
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
