export interface User {
  id: number
  nombre: string
  apellido: string
  email: string
  ruc: string | null
  activo: boolean
  plan_suscripcion_id: number | null
}

export interface Invoice {
  id: number
  usuario_id: number
  nombre_archivo_original: string
  path_archivo_almacenado: string
  fecha_carga: string
  fecha_emision_extraida: string | null
  mes_fiscal: number | null
  anio_fiscal: number | null
  timbrado_extraido: string | null
  ruc_emisor_extraido: string | null
  nombre_emisor_extraido: string | null
  ruc_adquiriente_extraido: string | null
  nombre_adquiriente_extraido: string | null
  numero_factura_extraido: string | null
  condicion_venta_extraida: string | null
  medio_pago_extraido: string | null
  tipo_comprobante_extraido: string | null
  monto_total_extraido: number | null
  monto_iva_10_extraido: number | null
  monto_iva_5_extraido: number | null
  monto_exenta_extraido: number | null
  tipo_operacion_para_usuario: string | null
  estado_procesamiento: string
  notas_error_validacion: string | null
}

export interface DeclarationSummary {
  mes_fiscal: number
  anio_fiscal: number
  total_facturas_compra: number
  total_facturas_venta: number
  total_monto_compras: number
  total_monto_ventas: number
  total_iva_10_compras: number
  total_iva_10_ventas: number
  total_iva_5_compras: number
  total_iva_5_ventas: number
  total_exenta_compras: number
  total_exenta_ventas: number
}

export interface SubscriptionPlan {
  id: number
  nombre_plan: string
  precio_mensual: number
  limite_facturas_mes: number | null
  descripcion: string | null
}
