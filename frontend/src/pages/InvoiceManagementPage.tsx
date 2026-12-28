"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { useParams, useNavigate } from "react-router-dom"
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import toast from "react-hot-toast"
import MainLayout from "../components/layout/MainLayout"
import Card from "../components/ui/Card"
import Button from "../components/ui/Button"
import Modal from "../components/ui/Modal"
import InvoiceTable from "../components/invoices/InvoiceTable"
import PeriodSummary from "../components/invoices/PeriodSummary"
import { getInvoices, getInvoiceFileUrl, updateInvoice, deleteInvoice } from "../api/invoices"
import { getDeclarationSummary, downloadDeclarationExcel } from "../api/declarations"
import type { Invoice, DeclarationSummary } from "../types"

const InvoiceManagementPage: React.FC = () => {
  const { year, month } = useParams<{ year: string; month: string }>()
  const navigate = useNavigate()
  const [isImageModalOpen, setIsImageModalOpen] = useState(false)
  const [selectedImageUrl, setSelectedImageUrl] = useState<string | null>(null)
  const [isGeneratingExcel, setIsGeneratingExcel] = useState(false)
  const queryClient = useQueryClient()

  // Convert params to numbers
  const yearNum = Number.parseInt(year || "0", 10)
  const monthNum = Number.parseInt(month || "0", 10)

  // Fetch invoices for the selected period
  const {
    data: invoices,
    isLoading: isLoadingInvoices,
    isFetching: isFetchingInvoices,
    error: invoicesError,
    refetch: refetchInvoices,
  } = useQuery(
    ["invoices", yearNum, monthNum],
    () =>
      getInvoices({
        anio_fiscal: yearNum,
        mes_fiscal: monthNum,
      }),
    {
      enabled: !!yearNum && !!monthNum,
    },
  )

  // Fetch declaration summary
  const {
    data: summary,
    isLoading: isLoadingSummary,
    isFetching: isFetchingSummary,
    error: summaryError,
    refetch: refetchSummary,
  } = useQuery<DeclarationSummary>(
    ["declarationSummary", yearNum, monthNum],
    () => getDeclarationSummary(yearNum, monthNum),
    {
      enabled: !!yearNum && !!monthNum,
    },
  )

  // Delete invoice mutation
  const deleteMutation = useMutation((invoiceId: number) => deleteInvoice(invoiceId), {
    onSuccess: () => {
      toast.success("Factura eliminada correctamente")
      queryClient.invalidateQueries(["invoices", yearNum, monthNum])
      queryClient.invalidateQueries(["declarationSummary", yearNum, monthNum])
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.detail || "Error al eliminar la factura")
    },
  })

  // Update invoice mutation
  const updateMutation = useMutation((invoice: Invoice) => updateInvoice(invoice.id, invoice), {
    onSuccess: () => {
      toast.success("Factura actualizada correctamente")
      queryClient.invalidateQueries(["invoices", yearNum, monthNum])
      queryClient.invalidateQueries(["declarationSummary", yearNum, monthNum])
    },
    onError: (error: any) => {
      const detail = error.response?.data?.detail
      const message = Array.isArray(detail)
        ? detail.map((e: any) => e.msg).join(", ")
        : typeof detail === "string"
          ? detail
          : "Error al actualizar la factura"
      toast.error(message)
    },
  })

  const handleViewOriginal = async (invoiceId: number) => {
    try {
      const url = await getInvoiceFileUrl(invoiceId)
      setSelectedImageUrl(url)
      setIsImageModalOpen(true)
    } catch (error) {
      toast.error("Error al cargar la imagen original")
    }
  }

  const handleEdit = (invoice: Invoice) => {
    updateMutation.mutate(invoice, {
      onSuccess: () => {
        // Además de la invalidación en onSuccess de la mutación,
        // invalidamos explícitamente la caché para esta factura específica
        queryClient.invalidateQueries(["invoice-edit", invoice.id])
      }
    })
  }

  const handleDelete = (invoiceId: number) => {
    if (window.confirm("¿Estás seguro de que deseas eliminar esta factura?")) {
      deleteMutation.mutate(invoiceId)
    }
  }

  const handleGenerateExcel = async () => {
    setIsGeneratingExcel(true)
    try {
      await downloadDeclarationExcel(yearNum, monthNum)
      toast.success("Excel generado y descargado correctamente")
    } catch (error: any) {
      toast.error(error?.message ?? "Error al generar el archivo Excel")
    } finally {
      setIsGeneratingExcel(false)
    }
  }

  const handleRefresh = () => {
    refetchInvoices()
    refetchSummary()
  }

  const getMonthName = (month: number) => {
    const months = [
      "Enero",
      "Febrero",
      "Marzo",
      "Abril",
      "Mayo",
      "Junio",
      "Julio",
      "Agosto",
      "Septiembre",
      "Octubre",
      "Noviembre",
      "Diciembre",
    ]
    return months[month - 1]
  }

  useEffect(() => {
    if (!isLoadingInvoices && invoices && invoices.length === 0) {
      navigate("/dashboard")
    }
  }, [isLoadingInvoices, invoices, monthNum, yearNum, navigate])

  if (isLoadingInvoices || isLoadingSummary) {
    return (
      <MainLayout>
        <div className="text-center py-12">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
          <p className="mt-4 text-gray-700">Cargando datos...</p>
        </div>
      </MainLayout>
    )
  }

  if (invoicesError) {
    return (
      <MainLayout>
        <Card>
          <div className="text-center py-8">
            <h3 className="text-lg font-medium text-red-600 mb-2">Error al cargar los datos</h3>
            <p className="text-gray-600 mb-6">
              No se pudieron cargar los datos para este período. Por favor, inténtalo de nuevo más tarde.
            </p>
            <Button onClick={handleRefresh} disabled={isFetchingInvoices || isFetchingSummary}>
              {isFetchingInvoices || isFetchingSummary ? "Reintentando..." : "Reintentar"}
            </Button>
          </div>
        </Card>
      </MainLayout>
    )
  }

  return (
    <MainLayout>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">
          Facturas: {getMonthName(monthNum)} {yearNum}
        </h1>
        <p className="text-gray-600">Gestiona tus facturas para este período fiscal</p>
      </div>

      {summary && <PeriodSummary summary={summary} onGenerateExcel={handleGenerateExcel} loading={isGeneratingExcel} />}

      <Card>
        <div className="mb-4 flex justify-between items-center">
          <h2 className="text-xl font-bold text-primary">Listado de Facturas</h2>
          <Button onClick={handleRefresh} variant="outline" size="sm" disabled={isFetchingInvoices || isFetchingSummary}>
            {isFetchingInvoices || isFetchingSummary ? "Actualizando..." : "Actualizar"}
          </Button>
        </div>

        <InvoiceTable
          invoices={(invoices || []).filter((inv: Invoice) => inv.estado_procesamiento !== "error_duplicado")}
          onViewOriginal={handleViewOriginal}
          onEdit={handleEdit}
          onDelete={handleDelete}
          onRefresh={handleRefresh}
          loading={isFetchingInvoices || isFetchingSummary}
        />
      </Card>

      <Modal isOpen={isImageModalOpen} onClose={() => setIsImageModalOpen(false)} title="Imagen Original" size="lg">
        <div className="flex justify-center">
          {selectedImageUrl && (
            <img
              src={selectedImageUrl || "/placeholder.svg"}
              alt="Factura original"
              className="max-w-full max-h-[70vh] object-contain"
            />
          )}
        </div>
      </Modal>
    </MainLayout>
  )
}

export default InvoiceManagementPage
