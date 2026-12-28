"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { useForm } from "react-hook-form"
import type { Invoice } from "../../types"
import Modal from "../ui/Modal"
import Button from "../ui/Button"
import { useAuth } from "../../context/AuthContext"

interface InvoiceEditModalProps {
  isOpen: boolean
  onClose: () => void
  invoice: Invoice
  onSave: (invoice: Invoice) => void
}

const InvoiceEditModal: React.FC<InvoiceEditModalProps> = ({ isOpen, onClose, invoice, onSave }) => {
  const { user } = useAuth()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    formState: { errors, isDirty },
    reset
  } = useForm({
    defaultValues: {
      fecha_emision_extraida: invoice.fecha_emision_extraida ? invoice.fecha_emision_extraida.split("T")[0] : "",
      timbrado_extraido: invoice.timbrado_extraido || "",
      ruc_emisor_extraido: invoice.ruc_emisor_extraido || "",
      nombre_emisor_extraido: invoice.nombre_emisor_extraido || "",
      ruc_adquiriente_extraido: invoice.ruc_adquiriente_extraido || "",
      nombre_adquiriente_extraido: invoice.nombre_adquiriente_extraido || "",
      numero_factura_extraido: invoice.numero_factura_extraido || "",
      condicion_venta_extraida: invoice.condicion_venta_extraida || "",
      medio_pago_extraido: invoice.medio_pago_extraido || "",
      tipo_comprobante_extraido: invoice.tipo_comprobante_extraido || "",
      monto_total_extraido: invoice.monto_total_extraido ?? 0,
      monto_iva_10_extraido: invoice.monto_iva_10_extraido ?? 0,
      monto_iva_5_extraido: invoice.monto_iva_5_extraido ?? 0,
      monto_exenta_extraido: invoice.monto_exenta_extraido ?? 0,
    },
  })
  
  // Actualizar el formulario cuando la factura cambie (al abrir/cerrar modal)
  useEffect(() => {
    reset({
      fecha_emision_extraida: invoice.fecha_emision_extraida ? invoice.fecha_emision_extraida.split("T")[0] : "",
      timbrado_extraido: invoice.timbrado_extraido || "",
      ruc_emisor_extraido: invoice.ruc_emisor_extraido || "",
      nombre_emisor_extraido: invoice.nombre_emisor_extraido || "",
      ruc_adquiriente_extraido: invoice.ruc_adquiriente_extraido || "",
      nombre_adquiriente_extraido: invoice.nombre_adquiriente_extraido || "",
      numero_factura_extraido: invoice.numero_factura_extraido || "",
      condicion_venta_extraida: invoice.condicion_venta_extraida || "",
      medio_pago_extraido: invoice.medio_pago_extraido || "",
      tipo_comprobante_extraido: invoice.tipo_comprobante_extraido || "",
      monto_total_extraido: invoice.monto_total_extraido ?? 0,
      monto_iva_10_extraido: invoice.monto_iva_10_extraido ?? 0,
      monto_iva_5_extraido: invoice.monto_iva_5_extraido ?? 0,
      monto_exenta_extraido: invoice.monto_exenta_extraido ?? 0,
    })
  }, [invoice, reset])
  
  // Reset error when modal opens or closes
  useEffect(() => {
    setError(null)
  }, [isOpen])

  const onSubmit = async (data: any) => {
    setLoading(true)
    setError(null)

    try {
      // Validate RUC
      const userRuc = user?.ruc
      if (userRuc && data.ruc_emisor_extraido !== userRuc && data.ruc_adquiriente_extraido !== userRuc) {
        setError("El RUC del usuario debe coincidir con el emisor o el adquiriente")
        setLoading(false)
        return
      }

      // Prepare updated invoice
      const updatedInvoice = {
        ...invoice,
        ...data,
      }

      onSave(updatedInvoice)
    } catch (err) {
      setError("Error al guardar los cambios. Por favor, inténtalo de nuevo.")
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Editar Factura" size="lg">
      <form onSubmit={handleSubmit(onSubmit)}>
        {error && <div className="mb-4 p-3 bg-red-100 text-red-700 rounded-md">{error}</div>}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Fecha de Emisión</label>
            <input
              type="date"
              className="input-field"
              {...register("fecha_emision_extraida", { required: "Este campo es requerido" })}
            />
            {errors.fecha_emision_extraida && (
              <p className="mt-1 text-sm text-red-600">{errors.fecha_emision_extraida.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Timbrado</label>
            <input type="text" className="input-field" {...register("timbrado_extraido")} />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">RUC Emisor</label>
            <input
              type="text"
              className="input-field"
              {...register("ruc_emisor_extraido", { required: "Este campo es requerido" })}
            />
            {errors.ruc_emisor_extraido && (
              <p className="mt-1 text-sm text-red-600">{errors.ruc_emisor_extraido.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Nombre Emisor</label>
            <input type="text" className="input-field" {...register("nombre_emisor_extraido")} />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">RUC Adquiriente</label>
            <input
              type="text"
              className="input-field"
              {...register("ruc_adquiriente_extraido", { required: "Este campo es requerido" })}
            />
            {errors.ruc_adquiriente_extraido && (
              <p className="mt-1 text-sm text-red-600">{errors.ruc_adquiriente_extraido.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Nombre Adquiriente</label>
            <input type="text" className="input-field" {...register("nombre_adquiriente_extraido")} />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Número de Factura</label>
            <input type="text" className="input-field" {...register("numero_factura_extraido")} />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Condición de Venta</label>
            <input type="text" className="input-field" {...register("condicion_venta_extraida")} />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Medio de pago</label>
            <input type="text" className="input-field" {...register("medio_pago_extraido")} />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Tipo de Comprobante</label>
            <input type="text" className="input-field" {...register("tipo_comprobante_extraido")} />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Monto Total</label>
            <input
              type="number"
              step="0.01"
              className="input-field"
              {...register("monto_total_extraido", { required: "Este campo es requerido" })}
            />
            {errors.monto_total_extraido && (
              <p className="mt-1 text-sm text-red-600">{errors.monto_total_extraido.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">IVA 10%</label>
            <input type="number" step="0.01" className="input-field" {...register("monto_iva_10_extraido")} />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">IVA 5%</label>
            <input type="number" step="0.01" className="input-field" {...register("monto_iva_5_extraido")} />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Exenta</label>
            <input type="number" step="0.01" className="input-field" {...register("monto_exenta_extraido")} />
          </div>
        </div>

        <div className="mt-6 flex justify-end space-x-3">
          <Button type="button" variant="outline" onClick={onClose} disabled={loading}>
            Cancelar
          </Button>
          <Button type="submit" variant="primary" disabled={loading || !isDirty}>
            {loading ? "Guardando..." : "Guardar Cambios"}
          </Button>
        </div>
      </form>
    </Modal>
  )
}

export default InvoiceEditModal
