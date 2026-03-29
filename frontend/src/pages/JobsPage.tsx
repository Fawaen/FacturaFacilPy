import type React from "react"
import { useState } from "react"
import { Link } from "react-router-dom"
import { useQuery } from "@tanstack/react-query"
import MainLayout from "../components/layout/MainLayout"
import Card from "../components/ui/Card"
import { getJobs, getJob } from "../api/jobs"
import { getInvoiceFileUrl } from "../api/invoices"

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
      return invoice.tipo_operacion_para_usuario === "Venta" ? (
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

// Expandable job row component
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
      {/* Job summary row */}
      <tr
        className={`border-b border-gray-100 transition ${expanded ? "bg-primary-50" : "hover:bg-gray-50"}`}
      >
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

      {/* Expanded invoices */}
      {expanded && (
        <tr className="border-b border-gray-100">
          <td colSpan={6} className="px-4 py-0 bg-gray-50">
            {loadingDetail ? (
              <p className="py-4 text-sm text-gray-500 text-center">Cargando archivos...</p>
            ) : !detail?.facturas?.length ? (
              <p className="py-4 text-sm text-gray-500 text-center">No hay archivos en este trabajo.</p>
            ) : (
              <table className="w-full text-sm my-2">
                <thead>
                  <tr className="text-xs text-gray-500 uppercase">
                    <th className="text-left py-2 px-3 font-semibold">Archivo</th>
                    <th className="text-left py-2 px-3 font-semibold">Resultado</th>
                    <th className="text-left py-2 px-3 font-semibold">Nota</th>
                    <th className="py-2 px-3 w-10" />
                  </tr>
                </thead>
                <tbody>
                  {detail.facturas.map((inv: JobInvoice) => (
                    <tr key={inv.id} className="border-t border-gray-200">
                      <td className="py-2 px-3 text-gray-700 max-w-xs truncate">
                        {inv.nombre_archivo_original || `Archivo #${inv.id}`}
                      </td>
                      <td className="py-2 px-3">{resultLabel(inv)}</td>
                      <td className="py-2 px-3 text-gray-400 text-xs">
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

const JobsPage: React.FC = () => {
  const { data: jobs, isLoading } = useQuery(["jobs"], getJobs)

  return (
    <MainLayout>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Trabajos de carga</h1>
        <p className="text-gray-600">Historial de todas tus cargas de archivos</p>
      </div>

      {isLoading ? (
        <div className="text-center py-12">
          <p className="text-gray-500">Cargando trabajos...</p>
        </div>
      ) : !jobs || jobs.length === 0 ? (
        <Card>
          <div className="text-center py-8">
            <h3 className="text-lg font-medium text-gray-900 mb-2">No hay trabajos aún</h3>
            <p className="text-gray-600 mb-6">Carga tus primeras facturas para ver el historial aquí.</p>
            <Link
              to="/upload"
              className="inline-flex items-center px-4 py-2 bg-primary text-white text-sm font-semibold rounded-lg hover:bg-primary-dark transition"
            >
              Cargar Facturas
            </Link>
          </div>
        </Card>
      ) : (
        <Card>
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
        </Card>
      )}
    </MainLayout>
  )
}

export default JobsPage
