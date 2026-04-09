"use client"

import type React from "react"
import { useState, useMemo, useEffect } from "react"
import { Link } from "react-router-dom"
import { useQuery } from "@tanstack/react-query"
import toast from "react-hot-toast"
import DatePicker from "react-datepicker"
import "react-datepicker/dist/react-datepicker.css"
import {
  Receipt,
  ShoppingCart,
  Store,
  AlertTriangle,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Upload,
  Calendar,
} from "lucide-react"

import MainLayout from "../components/layout/MainLayout"
import EvolucionChart from "../components/dashboard/EvolucionChart"
import IvaDonutChart from "../components/dashboard/IvaDonutChart"
import TopProveedores from "../components/dashboard/TopProveedores"
import PeriodCard from "../components/dashboard/PeriodCard"
import { getInvoices } from "../api/invoices"
import { useAuth } from "../context/AuthContext"
import type { Invoice } from "../types"

// ── constants ──────────────────────────────────────────────────────────────

const CARDS_PER_PAGE  = 3
const ERROR_STATES    = ["error_lectura","error_ruc_no_coincide","requiere_revision_manual","no_es_factura"]

// ── helpers ────────────────────────────────────────────────────────────────

const fmtCompact = (n: number) => {
  const full = new Intl.NumberFormat("es-PY", { style: "currency", currency: "PYG", maximumFractionDigits: 0 }).format(n)
  if (n >= 1_000_000_000) return `₲${(n / 1_000_000_000).toFixed(1)}B`
  if (n >= 1_000_000)     return `₲${(n / 1_000_000).toFixed(1)}M`
  if (n >= 1_000)         return `₲${Math.round(n / 1_000)}K`
  return full
}

const fmtDateLabel = (d: Date) =>
  d.toLocaleDateString("es-PY", { day: "2-digit", month: "2-digit", year: "2-digit" })

const getGreeting = () => {
  const h = new Date().getHours()
  if (h < 12) return "Buenos días"
  if (h < 18) return "Buenas tardes"
  return "Buenas noches"
}

const sumField = (arr: Invoice[], field: keyof Invoice) =>
  arr.reduce((s, inv) => s + (parseFloat(inv[field] as any) || 0), 0)

const trendPct = (cur: number, prev: number): number | null =>
  prev === 0 ? null : ((cur - prev) / Math.abs(prev)) * 100

/** All month/year pairs from start to end (inclusive), capped at maxMonths */
function getMonthsInRange(start: Date, end: Date, maxMonths = 999): { month: number; year: number }[] {
  const result: { month: number; year: number }[] = []
  let d = new Date(start.getFullYear(), start.getMonth(), 1)
  const endFirst = new Date(end.getFullYear(), end.getMonth(), 1)
  while (d <= endFirst && result.length < maxMonths) {
    result.push({ month: d.getMonth() + 1, year: d.getFullYear() })
    d = new Date(d.getFullYear(), d.getMonth() + 1, 1)
  }
  return result
}

/** Equivalent previous period (same number of months, immediately before rangeStart) */
function getPrevPeriodMonths(rangeStart: Date, numMonths: number): { month: number; year: number }[] {
  const prevEnd   = new Date(rangeStart.getFullYear(), rangeStart.getMonth() - 1, 1)
  const prevStart = new Date(prevEnd.getFullYear(),    prevEnd.getMonth() - numMonths + 1, 1)
  return getMonthsInRange(prevStart, prevEnd)
}

// ── sub-components ─────────────────────────────────────────────────────────

const TrendBadge: React.FC<{ pct: number | null }> = ({ pct }) => {
  if (pct === null) return null
  const up = pct >= 0
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold ${
      up ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
    }`}>
      {up ? "+" : ""}{pct.toFixed(1)}%
    </span>
  )
}

interface KpiCardProps {
  icon: React.ReactNode
  iconBg?: string
  value: string
  label: string
  sublabel: string
  trend?: number | null
  alert?: boolean
  href?: string
}

const KpiCard: React.FC<KpiCardProps> = ({ icon, iconBg, value, label, sublabel, trend = null, alert = false, href }) => (
  <div className={`bg-white rounded-2xl border p-5 flex flex-col gap-3 transition-shadow hover:shadow-md ${
    alert ? "border-red-200" : "border-gray-200"
  }`}>
    <div className="flex items-start justify-between">
      <div className={`p-2 rounded-xl border ${iconBg ?? (alert ? "bg-red-50 border-red-100" : "bg-gray-50 border-gray-100")}`}>
        {icon}
      </div>
      <TrendBadge pct={trend} />
    </div>
    <div>
      <p className="text-[28px] font-bold text-gray-900 leading-none tabular-nums">{value}</p>
      <p className="text-sm font-medium text-gray-700 mt-1.5">{label}</p>
      <p className="text-xs text-gray-400 mt-0.5">{sublabel}</p>
    </div>
    {href && (
      <div className="mt-auto pt-2 border-t border-gray-100">
        <Link to={href} className="flex items-center gap-1 text-xs font-medium text-primary hover:opacity-80 transition-opacity">
          Ver detalle <ArrowUpRight size={11} />
        </Link>
      </div>
    )}
  </div>
)

// ── default range: last 6 months ──────────────────────────────────────────
const _now = new Date()
const DEFAULT_START = new Date(_now.getFullYear(), _now.getMonth() - 6, 1)
const DEFAULT_END   = new Date(_now.getFullYear(), _now.getMonth() + 1, 0)

// ── main page ──────────────────────────────────────────────────────────────

const DashboardPage: React.FC = () => {
  const { user } = useAuth()

  const [startDate, setStartDate] = useState<Date | null>(DEFAULT_START)
  const [endDate,   setEndDate]   = useState<Date | null>(DEFAULT_END)
  const [periodPage, setPeriodPage] = useState(0)

  const { data: invoices = [], isLoading, error } = useQuery<Invoice[]>(
    ["invoices"],
    () => getInvoices(),
  )

  if (error) toast.error("Error al cargar los datos. Intenta de nuevo más tarde.")

  // Resolve effective range (handle partial selection)
  const effectiveStart = startDate ?? DEFAULT_START
  const effectiveEnd   = endDate   ?? startDate ?? DEFAULT_END

  // All month/year pairs in the selected range
  const rangeMonths = useMemo(
    () => getMonthsInRange(effectiveStart, effectiveEnd),
    [effectiveStart, effectiveEnd],
  )

  // Previous equivalent period
  const prevMonths = useMemo(
    () => getPrevPeriodMonths(effectiveStart, rangeMonths.length),
    [effectiveStart, rangeMonths.length],
  )

  // Reset pagination when range changes
  useEffect(() => { setPeriodPage(0) }, [effectiveStart, effectiveEnd])

  // ── derived data ───────────────────────────────────────────────────────

  const okInvoices = useMemo(
    () => invoices.filter((inv) => inv.estado_procesamiento === "procesada_ok"),
    [invoices],
  )

  const inRange = (inv: Invoice, months: { month: number; year: number }[]) =>
    months.some((m) => m.month === inv.mes_fiscal && m.year === inv.anio_fiscal)
  const selOk   = useMemo(() => okInvoices.filter((inv) => inRange(inv, rangeMonths)),  [okInvoices, rangeMonths])
  const prevOk  = useMemo(() => okInvoices.filter((inv) => inRange(inv, prevMonths)),   [okInvoices, prevMonths])

  const selCompras  = useMemo(() => selOk.filter((i)  => i.tipo_operacion_para_usuario?.toLowerCase() === "compra"), [selOk])
  const selVentas   = useMemo(() => selOk.filter((i)  => i.tipo_operacion_para_usuario?.toLowerCase() === "venta"),  [selOk])
  const prevCompras = useMemo(() => prevOk.filter((i) => i.tipo_operacion_para_usuario?.toLowerCase() === "compra"), [prevOk])
  const prevVentas  = useMemo(() => prevOk.filter((i) => i.tipo_operacion_para_usuario?.toLowerCase() === "venta"),  [prevOk])

  const totalComprasAmt = sumField(selCompras,  "monto_total_extraido")
  const totalVentasAmt  = sumField(selVentas,   "monto_total_extraido")
  const prevComprasAmt  = sumField(prevCompras, "monto_total_extraido")
  const prevVentasAmt   = sumField(prevVentas,  "monto_total_extraido")

  // All-time totals (not filtered by date) — shown as headline numbers in the chart
  const allTimeCompras = useMemo(
    () => sumField(okInvoices.filter((i) => i.tipo_operacion_para_usuario?.toLowerCase() === "compra"), "monto_total_extraido"),
    [okInvoices],
  )
  const allTimeVentas = useMemo(
    () => sumField(okInvoices.filter((i) => i.tipo_operacion_para_usuario?.toLowerCase() === "venta"), "monto_total_extraido"),
    [okInvoices],
  )

  const ivaCompras   = sumField(selCompras,  "monto_iva_10_extraido") + sumField(selCompras,  "monto_iva_5_extraido")
  const ivaVentas    = sumField(selVentas,   "monto_iva_10_extraido") + sumField(selVentas,   "monto_iva_5_extraido")
  const ivaPagar     = ivaVentas - ivaCompras
  const prevIvaPagar = (sumField(prevVentas, "monto_iva_10_extraido") + sumField(prevVentas, "monto_iva_5_extraido"))
                     - (sumField(prevCompras,"monto_iva_10_extraido") + sumField(prevCompras,"monto_iva_5_extraido"))

  const errorCount = useMemo(
    () => invoices.filter((inv) => ERROR_STATES.includes(inv.estado_procesamiento)).length,
    [invoices],
  )

  // IVA donut — full range, split by compras/ventas
  const makeIvaSegments = (arr: Invoice[]) => [
    { name: "IVA 10%", value: sumField(arr, "monto_iva_10_extraido"), color: "rgb(98,114,84)"   },
    { name: "IVA 5%",  value: sumField(arr, "monto_iva_5_extraido"),  color: "rgb(147,163,129)" },
    { name: "Exenta",  value: sumField(arr, "monto_exenta_extraido"), color: "rgb(205,215,194)" },
  ].filter((d) => d.value > 0)

  const ivaDonutCompras = useMemo(() => makeIvaSegments(selCompras), [selCompras])
  const ivaDonutVentas  = useMemo(() => makeIvaSegments(selVentas),  [selVentas])

  // Períodos fiscales — all processed periods regardless of date filter
  const periods = useMemo(() => {
    const periodMap = new Map<string, { year: number; month: number; invoices: Invoice[] }>()
    invoices
      .filter((inv) => inv.estado_procesamiento !== "error_duplicado")
      .forEach((inv) => {
        if (inv.anio_fiscal && inv.mes_fiscal) {
          const key = `${inv.anio_fiscal}-${inv.mes_fiscal}`
          if (!periodMap.has(key)) periodMap.set(key, { year: inv.anio_fiscal, month: inv.mes_fiscal, invoices: [] })
          periodMap.get(key)!.invoices.push(inv)
        }
      })
    return Array.from(periodMap.values())
      .map((p) => {
        const ok = p.invoices.filter((i) => i.estado_procesamiento === "procesada_ok")
        const errors = p.invoices.filter((i) => i.estado_procesamiento !== "procesada_ok")
        const ventas = ok.filter((i) => i.tipo_operacion_para_usuario === "VENTA")
        const compras = ok.filter((i) => i.tipo_operacion_para_usuario === "COMPRA")
        const ivaVentas10 = ventas.reduce((s, i) => s + (parseFloat(i.monto_iva_10_extraido as any) || 0), 0)
        const ivaCompras10 = compras.reduce((s, i) => s + (parseFloat(i.monto_iva_10_extraido as any) || 0), 0)
        const ivaVentas5 = ventas.reduce((s, i) => s + (parseFloat(i.monto_iva_5_extraido as any) || 0), 0)
        const ivaCompras5 = compras.reduce((s, i) => s + (parseFloat(i.monto_iva_5_extraido as any) || 0), 0)
        return {
          year: p.year,
          month: p.month,
          totalInvoices: ok.length,
          totalAmount: ok.reduce((s, i) => s + (parseFloat(i.monto_total_extraido as any) || 0), 0),
          errorCount: errors.length,
          ivaNet: (ivaVentas10 - ivaCompras10) + (ivaVentas5 - ivaCompras5),
        }
      })
      .sort((a, b) => a.year !== b.year ? b.year - a.year : b.month - a.month)
  }, [invoices])

  const totalPages   = Math.ceil(periods.length / CARDS_PER_PAGE)
  const pagedPeriods = periods.slice(periodPage * CARDS_PER_PAGE, periodPage * CARDS_PER_PAGE + CARDS_PER_PAGE)


  // ── render ─────────────────────────────────────────────────────────────

  return (
    <MainLayout>

      {/* ── Header + Date Range Filter ───────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            {getGreeting()}{user?.nombre ? `, ${user.nombre}!` : "!"}
          </h1>
          <p className="text-sm text-gray-400 mt-0.5">Resumen financiero</p>
        </div>

        {/* Range picker — same pill style as TopProveedores */}
        <DatePicker
          selectsRange
          startDate={startDate}
          endDate={endDate}
          onChange={(dates) => {
            const [start, end] = dates as [Date | null, Date | null]
            setStartDate(start)
            setEndDate(end)
          }}
          dateFormat="dd/MM/yy"
          popperPlacement="bottom-end"
          customInput={
            <button className="flex items-center gap-1.5 px-3 py-2 rounded-full border border-gray-200 bg-white hover:bg-gray-50 text-sm text-gray-600 transition-colors shadow-sm self-start">
              <Calendar size={13} className="text-primary shrink-0" />
              <span>
                {startDate ? fmtDateLabel(startDate) : "--"}
                {" – "}
                {endDate ? fmtDateLabel(endDate) : "--"}
              </span>
            </button>
          }
        />
      </div>

      {/* ── Two-column layout ─────────────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_356px] gap-6 items-start">

        {/* ── LEFT COLUMN ───────────────────────────────────────────── */}
        <div className="space-y-5">

          {/* KPI Cards */}
          <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
            <KpiCard
              icon={<Receipt size={17} className={ivaPagar >= 0 ? "text-primary" : "text-green-600"} />}
              iconBg={ivaPagar >= 0
                ? "bg-[rgb(236,240,231)] border-[rgb(220,228,212)]"
                : "bg-green-50 border-green-100"}
              value={isLoading ? "—" : fmtCompact(Math.abs(ivaPagar))}
              label={ivaPagar < 0 ? "Crédito Fiscal" : "IVA a Pagar"}
              sublabel="IVA ventas − IVA compras"
              trend={trendPct(ivaPagar, prevIvaPagar)}
            />
            <KpiCard
              icon={<ShoppingCart size={17} className="text-gray-600" />}
              value={isLoading ? "—" : fmtCompact(totalComprasAmt)}
              label="Total Compras"
              sublabel={`${selCompras.length} facturas`}
              trend={trendPct(totalComprasAmt, prevComprasAmt)}
            />
            <KpiCard
              icon={<Store size={17} className="text-gray-600" />}
              value={isLoading ? "—" : fmtCompact(totalVentasAmt)}
              label="Total Ventas"
              sublabel={`${selVentas.length} facturas`}
              trend={trendPct(totalVentasAmt, prevVentasAmt)}
            />
            <KpiCard
              icon={<AlertTriangle size={17} className={errorCount > 0 ? "text-red-500" : "text-gray-400"} />}
              value={isLoading ? "—" : errorCount.toString()}
              label="Con Error"
              sublabel="Requieren revisión manual"
              alert={errorCount > 0}
              href="/upload"
            />
          </div>

          {/* Evolution Chart */}
          <EvolucionChart
            invoices={okInvoices}
            allTimeCompras={allTimeCompras}
            allTimeVentas={allTimeVentas}
            comprasTrend={trendPct(totalComprasAmt, prevComprasAmt)}
            ventasTrend={trendPct(totalVentasAmt, prevVentasAmt)}
            isLoading={isLoading}
          />

          {/* Períodos Fiscales */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-xl font-bold text-gray-900">Períodos Fiscales</h2>
                <p className="text-gray-600 text-sm">
                  Selecciona un período para ver y gestionar sus facturas
                </p>
              </div>
              {totalPages > 1 && (
                <div className="flex gap-2">
                  <button
                    onClick={() => setPeriodPage((p) => Math.max(0, p - 1))}
                    disabled={periodPage === 0}
                    className="w-8 h-8 flex items-center justify-center rounded border border-gray-300 text-gray-600 hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    <ChevronLeft size={16} />
                  </button>
                  <button
                    onClick={() => setPeriodPage((p) => Math.min(totalPages - 1, p + 1))}
                    disabled={periodPage >= totalPages - 1}
                    className="w-8 h-8 flex items-center justify-center rounded border border-gray-300 text-gray-600 hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    <ChevronRight size={16} />
                  </button>
                </div>
              )}
            </div>

            {isLoading ? (
              <div className="text-center py-12">
                <p className="text-gray-500">Cargando períodos fiscales...</p>
              </div>
            ) : periods.length === 0 ? (
              <div className="bg-white rounded-lg shadow-md p-6 text-center py-8">
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  No hay períodos fiscales disponibles
                </h3>
                <p className="text-gray-600 mb-6">
                  Comienza cargando tus facturas para crear tu primer período fiscal.
                </p>
                <Link to="/upload">
                  <button className="inline-flex items-center gap-2 px-4 py-2 bg-primary text-white text-sm font-medium rounded-md hover:bg-primary-dark transition-colors">
                    <Upload size={14} /> Cargar Facturas
                  </button>
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {pagedPeriods.map((period) => (
                  <PeriodCard
                    key={`${period.year}-${period.month}`}
                    year={period.year}
                    month={period.month}
                    totalInvoices={period.totalInvoices}
                    totalAmount={period.totalAmount}
                    errorCount={period.errorCount}
                    ivaNet={period.ivaNet}
                  />
                ))}
              </div>
            )}
          </div>
        </div>

        {/* ── RIGHT SIDEBAR ─────────────────────────────────────────── */}
        <div className="space-y-5">
          <TopProveedores startDate={startDate} endDate={endDate} />
          <IvaDonutChart dataCompras={ivaDonutCompras} dataVentas={ivaDonutVentas} isLoading={isLoading} />
        </div>

      </div>
    </MainLayout>
  )
}

export default DashboardPage
