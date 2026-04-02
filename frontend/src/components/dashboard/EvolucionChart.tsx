import type React from "react"
import { useState, useMemo } from "react"
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts"
import type { Invoice } from "../../types"

interface Props {
  invoices: Invoice[]
  allTimeCompras: number
  allTimeVentas: number
  comprasTrend: number | null
  ventasTrend: number | null
  isLoading?: boolean
}

type Period = "weekly" | "monthly" | "yearly"

const PRIMARY       = "rgb(98,114,84)"
const PRIMARY_LIGHT = "rgb(147,163,129)"
const MONTH_NAMES   = ["Ene","Feb","Mar","Abr","May","Jun","Jul","Ago","Sep","Oct","Nov","Dic"]

// ── formatters ──────────────────────────────────────────────────────────────

const fmtCurrency = (n: number) =>
  new Intl.NumberFormat("es-PY", { style: "currency", currency: "PYG", maximumFractionDigits: 0 }).format(n)

const fmtAxis = (n: number) => {
  if (n >= 1_000_000_000) return `${(n / 1_000_000_000).toFixed(0)}B`
  if (n >= 1_000_000)     return `${(n / 1_000_000).toFixed(0)}M`
  if (n >= 1_000)         return `${Math.round(n / 1_000)}K`
  return `${n}`
}

const fmtCompact = (n: number) => {
  if (n >= 1_000_000_000) return `₲${(n / 1_000_000_000).toFixed(1)}B`
  if (n >= 1_000_000)     return `₲${(n / 1_000_000).toFixed(1)}M`
  if (n >= 1_000)         return `₲${Math.round(n / 1_000)}K`
  return fmtCurrency(n)
}

// ── data helpers ─────────────────────────────────────────────────────────────

const amt  = (inv: Invoice) => parseFloat(inv.monto_total_extraido as any) || 0
const tipo = (inv: Invoice) => inv.tipo_operacion_para_usuario?.toLowerCase()

interface DataPoint { mes: string; compras: number; ventas: number }

function buildYearly(invoices: Invoice[]): DataPoint[] {
  const map = new Map<number, DataPoint>()
  invoices.forEach((inv) => {
    if (!inv.anio_fiscal) return
    if (!map.has(inv.anio_fiscal))
      map.set(inv.anio_fiscal, { mes: String(inv.anio_fiscal), compras: 0, ventas: 0 })
    const e = map.get(inv.anio_fiscal)!
    if (tipo(inv) === "compra") e.compras += amt(inv)
    else if (tipo(inv) === "venta") e.ventas += amt(inv)
  })
  return Array.from(map.entries())
    .sort(([a], [b]) => a - b)
    .map(([, v]) => v)
}

function buildMonthly(invoices: Invoice[]): DataPoint[] {
  const now   = new Date()
  const months: { month: number; year: number }[] = []
  for (let i = 11; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
    months.push({ month: d.getMonth() + 1, year: d.getFullYear() })
  }
  return months.map(({ month, year }) => {
    const mInv = invoices.filter((inv) => inv.mes_fiscal === month && inv.anio_fiscal === year)
    return {
      mes:     MONTH_NAMES[month - 1],
      compras: mInv.filter((i) => tipo(i) === "compra").reduce((s, i) => s + amt(i), 0),
      ventas:  mInv.filter((i) => tipo(i) === "venta").reduce((s, i) => s + amt(i), 0),
    }
  })
}

function buildWeekly(invoices: Invoice[]): DataPoint[] {
  const now   = new Date()
  const weeks: { start: Date; end: Date; label: string }[] = []
  for (let i = 7; i >= 0; i--) {
    const end   = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i * 7)
    const start = new Date(end.getFullYear(), end.getMonth(), end.getDate() - 6)
    const label = end.toLocaleDateString("es-PY", { month: "short", day: "numeric" })
    weeks.push({ start, end, label })
  }
  return weeks.map(({ start, end, label }) => {
    const wInv = invoices.filter((inv) => {
      if (!inv.fecha_emision_extraida) return false
      // Parse as local date to avoid UTC midnight shifting the day (e.g. "2026-02-27" → Feb 26)
      const [y, mo, dy] = inv.fecha_emision_extraida.split("T")[0].split("-").map(Number)
      const d = new Date(y, mo - 1, dy)
      return d >= start && d <= end
    })
    return {
      mes:     label,
      compras: wInv.filter((i) => tipo(i) === "compra").reduce((s, i) => s + amt(i), 0),
      ventas:  wInv.filter((i) => tipo(i) === "venta").reduce((s, i) => s + amt(i), 0),
    }
  })
}

// ── sub-components ───────────────────────────────────────────────────────────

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

const CustomTooltip: React.FC<any> = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-white border border-gray-200 rounded-xl shadow-lg overflow-hidden text-sm min-w-[150px]">
      <p className="text-xs text-gray-400 px-3 pt-2.5 pb-1.5 border-b border-gray-100">{label}</p>
      <div className="px-3 py-2 space-y-1.5">
        {payload.map((entry: any) => (
          <div key={entry.name} className="flex items-center gap-2">
            <div className="w-0.5 h-4 rounded-full" style={{ backgroundColor: entry.stroke }} />
            <span className="text-xs text-gray-500 capitalize">{entry.name}</span>
            <span className="font-bold text-gray-900 text-xs ml-auto tabular-nums">
              {fmtCurrency(entry.value)}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}

// ── main component ───────────────────────────────────────────────────────────

const PERIODS: { key: Period; label: string }[] = [
  { key: "weekly",  label: "Semanal" },
  { key: "monthly", label: "Mensual" },
  { key: "yearly",  label: "Anual"   },
]

const EvolucionChart: React.FC<Props> = ({
  invoices,
  allTimeCompras,
  allTimeVentas,
  comprasTrend,
  ventasTrend,
  isLoading = false,
}) => {
  const [period, setPeriod] = useState<Period>("monthly")

  const data = useMemo(() => {
    if (period === "yearly")  return buildYearly(invoices)
    if (period === "monthly") return buildMonthly(invoices)
    return buildWeekly(invoices)
  }, [invoices, period])

  return (
    <div className="bg-white rounded-2xl border border-gray-200 p-5">
      {/* Header row */}
      <div className="flex items-start justify-between mb-4">
        <div>
          <h2 className="text-base font-semibold text-gray-900">Evolución</h2>
          <p className="text-xs text-gray-400 mt-0.5">Compras y ventas — historial completo</p>
        </div>

        {/* Period toggle */}
        <div className="flex bg-gray-100 rounded-lg p-0.5 text-xs">
          {PERIODS.map(({ key, label }) => (
            <button
              key={key}
              onClick={() => setPeriod(key)}
              className={`px-3 py-1.5 rounded-md font-medium transition-all ${
                period === key
                  ? "bg-white text-gray-800 shadow-sm"
                  : "text-gray-400 hover:text-gray-600"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* All-time totals */}
      <div className="flex gap-8 mb-5">
        <div>
          <div className="flex items-center gap-1.5 mb-0.5">
            <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: PRIMARY_LIGHT }} />
            <span className="text-xs text-gray-400">Total Compras</span>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold text-gray-900 tabular-nums">
              {isLoading ? "—" : fmtCompact(allTimeCompras)}
            </span>
            <TrendBadge pct={comprasTrend} />
          </div>
        </div>
        <div>
          <div className="flex items-center gap-1.5 mb-0.5">
            <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: PRIMARY }} />
            <span className="text-xs text-gray-400">Total Ventas</span>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold text-gray-900 tabular-nums">
              {isLoading ? "—" : fmtCompact(allTimeVentas)}
            </span>
            <TrendBadge pct={ventasTrend} />
          </div>
        </div>
      </div>

      {/* Chart */}
      {isLoading ? (
        <div className="h-52 flex items-center justify-center text-sm text-gray-400">
          Cargando datos...
        </div>
      ) : (
        <div className="h-52">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 4, right: 4, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="gradCompras" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor={PRIMARY_LIGHT} stopOpacity={0.25} />
                  <stop offset="95%" stopColor={PRIMARY_LIGHT} stopOpacity={0}    />
                </linearGradient>
                <linearGradient id="gradVentas" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor={PRIMARY} stopOpacity={0.2} />
                  <stop offset="95%" stopColor={PRIMARY} stopOpacity={0}   />
                </linearGradient>
              </defs>

              <CartesianGrid vertical={false} stroke="#f0f1ef" strokeDasharray="4 4" />
              <XAxis
                dataKey="mes"
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 11, fill: "#9ca3af" }}
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 11, fill: "#9ca3af" }}
                tickFormatter={fmtAxis}
                width={44}
              />
              <Tooltip
                content={<CustomTooltip />}
                cursor={{ stroke: "#d1d5db", strokeWidth: 1, strokeDasharray: "4 3" }}
              />
              <Area
                type="monotone"
                dataKey="compras"
                name="Compras"
                stroke={PRIMARY_LIGHT}
                strokeWidth={2}
                fill="url(#gradCompras)"
                dot={false}
                activeDot={{ r: 4, fill: PRIMARY_LIGHT, strokeWidth: 2, stroke: "#fff" }}
              />
              <Area
                type="monotone"
                dataKey="ventas"
                name="Ventas"
                stroke={PRIMARY}
                strokeWidth={2}
                fill="url(#gradVentas)"
                dot={false}
                activeDot={{ r: 4, fill: PRIMARY, strokeWidth: 2, stroke: "#fff" }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  )
}

export default EvolucionChart
