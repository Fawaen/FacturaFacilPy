"use client"

import type React from "react"
import { useState } from "react"
import { useQuery } from "@tanstack/react-query"
import type { Invoice } from "../../types"
import StatusBadge from "../ui/StatusBadge"
import Tooltip from "../ui/Tooltip"
import Button from "../ui/Button"
import InvoiceEditModal from "./InvoiceEditModal"
import { getInvoiceForEdit } from "../../api/invoices"
import toast from "react-hot-toast"

interface InvoiceTableProps {
  invoices: Invoice[]
  onViewOriginal: (invoiceId: number) => void
  onEdit: (invoice: Invoice) => void
  onDelete: (invoiceId: number) => void
  onRefresh: () => void
  loading?: boolean
}

const InvoiceTable: React.FC<InvoiceTableProps> = ({ invoices, onViewOriginal, onEdit, onDelete, onRefresh, loading = false }) => {
  const [selectedInvoiceId, setSelectedInvoiceId] = useState<number | null>(null)
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)

  // Fetch invoice data for editing
  const {
    data: selectedInvoice,
    isLoading,
    error,
    refetch
  } = useQuery(["invoice-edit", selectedInvoiceId], () => (selectedInvoiceId ? getInvoiceForEdit(selectedInvoiceId) : null), {
    enabled: selectedInvoiceId !== null && isEditModalOpen,
    onError: () => {
      toast.error("Error al cargar los datos de la factura para edición")
      setIsEditModalOpen(false)
    },
    // Siempre refetch cuando se abre el modal de edición
    staleTime: 0,
    cacheTime: 0
  })

  const handleEditClick = (invoice: Invoice) => {
    setSelectedInvoiceId(invoice.id)
    setIsEditModalOpen(true)
  }

  const handleEditSave = (updatedInvoice: Invoice) => {
    onEdit(updatedInvoice)
    setIsEditModalOpen(false)
    setSelectedInvoiceId(null)
  }

  const handleCloseModal = () => {
    setIsEditModalOpen(false)
    // Pequeño retraso para asegurar una transición suave del modal
    setTimeout(() => {
      setSelectedInvoiceId(null)
    }, 100)
  }

  const formatDate = (dateString: string | null) => {
    if (!dateString) return "N/A"
    // Parse as local date to avoid UTC-to-local timezone shift (e.g. "2026-02-27" → Feb 26)
    const [year, month, day] = dateString.split("T")[0].split("-").map(Number)
    return new Date(year, month - 1, day).toLocaleDateString("es-PY")
  }

  const formatCurrency = (amount: number | null) => {
    if (amount === null) return "N/A"
    return new Intl.NumberFormat("es-PY", {
      style: "currency",
      currency: "PYG",
      minimumFractionDigits: 0,
    }).format(amount)
  }

  if (invoices.length === 0) {
    return (
      <div className="text-center py-8">
        <p className="text-gray-500">No hay facturas para mostrar en este período.</p>
        <Button onClick={onRefresh} className="mt-4" disabled={loading}>
          {loading ? "Actualizando..." : "Actualizar"}
        </Button>
      </div>
    )
  }

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-gray-light">
        <thead className="bg-gray-lighter">
          <tr>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">Fecha</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">Tipo</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
              Emisor / RUC
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
              Nº Factura
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">Monto</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">Estado</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">Acciones</th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-light">
          {invoices.map((invoice) => (
            <tr key={invoice.id} className="hover:bg-gray-50">
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                {formatDate(invoice.fecha_emision_extraida)}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                {invoice.tipo_operacion_para_usuario || "N/A"}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                <div>{invoice.nombre_emisor_extraido || "N/A"}</div>
                <div className="text-xs text-gray-500">{invoice.ruc_emisor_extraido || "N/A"}</div>
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                {invoice.numero_factura_extraido || "N/A"}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                {formatCurrency(invoice.monto_total_extraido)}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                {invoice.notas_error_validacion ? (
                  <Tooltip content={invoice.notas_error_validacion}>
                    <div>
                      <StatusBadge status={invoice.estado_procesamiento} />
                    </div>
                  </Tooltip>
                ) : (
                  <StatusBadge status={invoice.estado_procesamiento} />
                )}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                <div className="flex space-x-2">
                  <button
                    onClick={() => onViewOriginal(invoice.id)}
                    className="text-primary hover:text-primary-dark"
                    title="Ver original"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                      <path d="M10 12a2 2 0 100-4 2 2 0 000 4z" />
                      <path
                        fillRule="evenodd"
                        d="M.458 10C1.732 5.943 5.522 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.064 7-9.542 7S1.732 14.057.458 10zM14 10a4 4 0 11-8 0 4 4 0 018 0z"
                        clipRule="evenodd"
                      />
                    </svg>
                  </button>
                  <button
                    onClick={() => handleEditClick(invoice)}
                    className="text-secondary hover:text-secondary-dark"
                    title="Editar"
                    disabled={
                      invoice.estado_procesamiento === "pendiente" || invoice.estado_procesamiento === "procesando"
                    }
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                      <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" />
                    </svg>
                  </button>
                  <button
                    onClick={() => onDelete(invoice.id)}
                    className="text-red-600 hover:text-red-800"
                    title="Eliminar"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                      <path
                        fillRule="evenodd"
                        d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z"
                        clipRule="evenodd"
                      />
                    </svg>
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {isEditModalOpen && selectedInvoice && (
        <InvoiceEditModal
          isOpen={isEditModalOpen}
          onClose={handleCloseModal}
          invoice={selectedInvoice}
          onSave={handleEditSave}
        />
      )}

      {isEditModalOpen && isLoading && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-4 rounded-md shadow-lg">
            <div className="flex items-center">
              <div className="inline-block animate-spin rounded-full h-6 w-6 border-t-2 border-b-2 border-primary mr-2"></div>
              <p>Cargando datos de la factura...</p>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default InvoiceTable
