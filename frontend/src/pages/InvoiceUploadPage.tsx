"use client"

import type React from "react"
import { useState } from "react"
import { useQuery } from "@tanstack/react-query"
import toast from "react-hot-toast"
import MainLayout from "../components/layout/MainLayout"
import Card from "../components/ui/Card"
import FileUploader from "../components/invoices/FileUploader"
import { uploadInvoices, getInvoiceFileUrl } from "../api/invoices"
import { getJobs, getJob } from "../api/jobs"

// ── Types ──────────────────────────────────────────────────────────────────

interface Job {
  id: number
  fecha_creacion: string
  total_archivos: number
  exitosos: number
  fallidos: number
  estado: string
}

interface JobInvoice {
  id: number
  nombre_archivo_original: string | null
  estado_procesamiento: string
  tipo_operacion_para_usuario: string | null
  notas_error_validacion: string | null
}

// ── Helpers ────────────────────────────────────────────────────────────────

const estadoBadge = (estado: string) => {
  switch (estado) {
    case "completado":
      return (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
          Completado
        </span>
      )
    case "completado_con_errores":
      return (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
          Completado con errores
        </span>
      )
    default:
      return (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
          Procesando...
        </span>
      )
  }
}

const resultLabel = (invoice: JobInvoice) => {
  switch (invoice.estado_procesamiento) {
    case "procesada_ok":
      return invoice.tipo_operacion_para_usuario?.toUpperCase() === "VENTA" ? (
        <span className="inline-flex items-center gap-1.5 text-green-700 font-medium text-xs">
          <span className="w-1.5 h-1.5 rounded-full bg-green-500 inline-block" />
          Venta
        </span>
      ) : (
        <span className="inline-flex items-center gap-1.5 text-blue-700 font-medium text-xs">
          <span className="w-1.5 h-1.5 rounded-full bg-blue-500 inline-block" />
          Compra
        </span>
      )
    case "error_lectura":
      return (
        <span className="inline-flex items-center gap-1.5 text-red-600 font-medium text-xs">
          <span className="w-1.5 h-1.5 rounded-full bg-red-500 inline-block" />
          Error de lectura
        </span>
      )
    case "no_es_factura":
      return (
        <span className="inline-flex items-center gap-1.5 text-orange-600 font-medium text-xs">
          <span className="w-1.5 h-1.5 rounded-full bg-orange-500 inline-block" />
          No es factura
        </span>
      )
    case "error_ruc_no_coincide":
      return (
        <span className="inline-flex items-center gap-1.5 text-yellow-700 font-medium text-xs">
          <span className="w-1.5 h-1.5 rounded-full bg-yellow-500 inline-block" />
          RUC no coincide
        </span>
      )
    case "error_duplicado":
      return (
        <span className="inline-flex items-center gap-1.5 text-purple-700 font-medium text-xs">
          <span className="w-1.5 h-1.5 rounded-full bg-purple-500 inline-block" />
          Duplicada
        </span>
      )
    case "procesando":
      return (
        <span className="inline-flex items-center gap-1.5 text-blue-500 font-medium text-xs">
          <span className="w-1.5 h-1.5 rounded-full bg-blue-400 inline-block animate-pulse" />
          Procesando...
        </span>
      )
    default:
      return (
        <span className="inline-flex items-center gap-1.5 text-gray-500 font-medium text-xs">
          <span className="w-1.5 h-1.5 rounded-full bg-gray-400 inline-block" />
          Pendiente
        </span>
      )
  }
}

// ── JobRow ─────────────────────────────────────────────────────────────────

const JobRow: React.FC<{ job: Job }> = ({ job }) => {
  const [expanded, setExpanded] = useState(false)
  const [viewingId, setViewingId] = useState<number | null>(null)

  const { data: detail, isLoading: loadingDetail } = useQuery(
    ["job", job.id],
    () => getJob(job.id),
    {
      enabled: expanded,
      refetchInterval: (data) => (data?.estado === "procesando" ? 3000 : false),
    }
  )

  const handleViewFile = async (invoiceId: number) => {
    setViewingId(invoiceId)
    try {
      const url = await getInvoiceFileUrl(invoiceId)
      window.open(url, "_blank")
    } catch {
      // silently fail
    } finally {
      setViewingId(null)
    }
  }

  return (
    <>
      <tr className={`border-b border-gray-100 transition ${expanded ? "bg-primary-50" : "hover:bg-gray-50"}`}>
        <td className="py-3 px-4 text-gray-700 text-sm">
          {new Date(job.fecha_creacion).toLocaleString("es-PY", {
            day: "2-digit",
            month: "2-digit",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
          })}
        </td>
        <td className="py-3 px-4 text-center text-gray-700 text-sm">{job.total_archivos}</td>
        <td className="py-3 px-4 text-center font-medium text-green-700 text-sm">{job.exitosos}</td>
        <td className="py-3 px-4 text-center font-medium text-red-600 text-sm">{job.fallidos}</td>
        <td className="py-3 px-4">{estadoBadge(job.estado)}</td>
        <td className="py-3 px-4 text-right">
          <button
            onClick={() => setExpanded(!expanded)}
            className={`inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded-md border transition ${
              expanded
                ? "bg-primary text-white border-primary"
                : "text-gray-600 border-gray-300 hover:border-primary hover:text-primary"
            }`}
          >
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              className={`transition-transform duration-200 ${expanded ? "rotate-180" : ""}`}
            >
              <path d="m6 9 6 6 6-6" />
            </svg>
            {expanded ? "Cerrar" : "Ver archivos"}
          </button>
        </td>
      </tr>

      {expanded && (
        <tr className="border-b border-gray-100">
          <td colSpan={6} className="px-4 py-0 bg-gray-50">
            {loadingDetail ? (
              <p className="py-4 text-sm text-gray-500 text-center">Cargando archivos...</p>
            ) : !detail?.facturas?.length ? (
              <p className="py-4 text-sm text-gray-500 text-center">No hay archivos en este trabajo.</p>
            ) : (
              <table className="w-full text-sm my-2 table-fixed">
                <colgroup>
                  <col style={{ width: "40%" }} />
                  <col style={{ width: "20%" }} />
                  <col style={{ width: "35%" }} />
                  <col style={{ width: "40px" }} />
                </colgroup>
                <thead>
                  <tr className="text-xs text-gray-500 uppercase">
                    <th className="text-left py-2 px-3 font-semibold">Archivo</th>
                    <th className="text-left py-2 px-3 font-semibold">Resultado</th>
                    <th className="text-left py-2 px-3 font-semibold">Nota</th>
                    <th className="py-2 px-3" />
                  </tr>
                </thead>
                <tbody>
                  {detail.facturas.map((inv: JobInvoice) => (
                    <tr key={inv.id} className="border-t border-gray-200">
                      <td className="py-2 px-3 text-gray-700 truncate">
                        {inv.nombre_archivo_original || `Archivo #${inv.id}`}
                      </td>
                      <td className="py-2 px-3">{resultLabel(inv)}</td>
                      <td className="py-2 px-3 text-gray-400 text-xs truncate">
                        {inv.notas_error_validacion || "—"}
                      </td>
                      <td className="py-2 px-3 text-right">
                        <button
                          onClick={() => handleViewFile(inv.id)}
                          disabled={viewingId === inv.id}
                          title="Ver archivo"
                          className="p-1.5 rounded-md text-gray-400 hover:text-primary hover:bg-primary/10 transition disabled:opacity-50"
                        >
                          {viewingId === inv.id ? (
                            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="animate-spin">
                              <path d="M21 12a9 9 0 1 1-6.219-8.56" />
                            </svg>
                          ) : (
                            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                              <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                              <circle cx="12" cy="12" r="3" />
                            </svg>
                          )}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </td>
        </tr>
      )}
    </>
  )
}

// ── Main Page ──────────────────────────────────────────────────────────────

const InvoiceUploadPage: React.FC = () => {
  const [uploading, setUploading] = useState(false)

  const { data: jobs, isLoading: isLoadingJobs, refetch: refetchJobs } = useQuery(["jobs"], getJobs)

  const handleFilesSelected = async (files: File[]) => {
    setUploading(true)
    try {
      await uploadInvoices(files)
      toast.success(`Se han cargado ${files.length} facturas correctamente`)
      refetchJobs()
    } catch (error: any) {
      console.error("Error al cargar facturas:", error)
      const errorMessage =
        error.response?.data?.detail || "Error al cargar las facturas. Por favor, inténtalo de nuevo."
      toast.error(errorMessage)
    } finally {
      setUploading(false)
    }
  }

  return (
    <MainLayout>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Cargar Facturas</h1>
        <p className="text-gray-600">Sube tus facturas para procesarlas automáticamente</p>
      </div>

      <Card className="mb-6">
        <div className="mb-6">
          <h2 className="text-lg font-semibold text-primary mb-2">Instrucciones</h2>
          <ul className="list-disc list-inside text-gray-700 space-y-2">
            <li>Puedes subir múltiples facturas a la vez (máximo 10 archivos)</li>
            <li>Formatos aceptados: JPG, PNG, PDF, HEIC</li>
            <li>Tamaño máximo por archivo: 10MB</li>
            <li>Asegúrate de que las imágenes sean claras y legibles para una mejor extracción de datos</li>
            <li>El sistema extraerá automáticamente los datos y los organizará por período fiscal</li>
          </ul>
        </div>

        {uploading ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
            <p className="mt-4 text-gray-700">Subiendo y procesando facturas...</p>
            <p className="text-sm text-gray-500 mt-2">
              Esto puede tomar unos momentos dependiendo del número y tamaño de los archivos.
            </p>
          </div>
        ) : (
          <FileUploader onFilesSelected={handleFilesSelected} />
        )}
      </Card>

      {/* Jobs history */}
      <div className="mb-4">
        <h2 className="text-xl font-bold text-gray-900">Historial de cargas</h2>
        <p className="text-gray-600 text-sm">Todas tus cargas de archivos anteriores</p>
      </div>

      <Card>
        {isLoadingJobs ? (
          <div className="text-center py-8">
            <p className="text-gray-500">Cargando historial...</p>
          </div>
        ) : !jobs || jobs.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-gray-500">Aún no hay cargas registradas.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-4 font-semibold text-gray-600">Fecha</th>
                  <th className="text-center py-3 px-4 font-semibold text-gray-600">Archivos</th>
                  <th className="text-center py-3 px-4 font-semibold text-gray-600">Exitosos</th>
                  <th className="text-center py-3 px-4 font-semibold text-gray-600">Fallidos</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-600">Estado</th>
                  <th className="py-3 px-4" />
                </tr>
              </thead>
              <tbody>
                {jobs.map((job: Job) => (
                  <JobRow key={job.id} job={job} />
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </MainLayout>
  )
}

export default InvoiceUploadPage
