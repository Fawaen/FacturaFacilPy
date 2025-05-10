import re
from typing import Tuple, Optional

def validate_paraguayan_ruc(ruc: str) -> Tuple[bool, Optional[str]]:
    """
    Valida un RUC paraguayo.
    
    Args:
        ruc: RUC a validar en formato "XXXXXXX-Y"
        
    Returns:
        Tupla (es_valido, mensaje_error)
    """
    # Verificar formato básico
    if not ruc:
        return False, "RUC no puede estar vacío"
    
    # Verificar formato con regex
    if not re.match(r'^\d{6,8}-\d$', ruc):
        return False, "Formato de RUC inválido. Debe ser XXXXXXX-Y"
    
    # Separar base y dígito verificador
    parts = ruc.split('-')
    if len(parts) != 2:
        return False, "Formato de RUC inválido"
    
    base = parts[0]
    verificador = parts[1]
    
    # Verificar que el dígito verificador sea un número
    if not verificador.isdigit():
        return False, "Dígito verificador debe ser un número"
    
    # Algoritmo de validación del dígito verificador
    # Nota: Esta es una implementación simplificada. El algoritmo real
    # puede ser más complejo y específico para Paraguay.
    try:
        # Convertir a enteros
        base_num = int(base)
        verificador_num = int(verificador)
        
        # Algoritmo de validación (ejemplo simplificado)
        # En un sistema real, se debería implementar el algoritmo oficial
        # de validación de RUC de Paraguay
        suma = 0
        multiplicador = 2
        
        for digito in reversed(base):
            suma += int(digito) * multiplicador
            multiplicador += 1
            if multiplicador > 9:
                multiplicador = 2
        
        resto = suma % 11
        digito_calculado = 11 - resto
        if digito_calculado >= 10:
            digito_calculado = 0
        
        if digito_calculado != verificador_num:
            return False, "Dígito verificador inválido"
        
        return True, None
    except Exception as e:
        return False, f"Error en validación: {str(e)}"
