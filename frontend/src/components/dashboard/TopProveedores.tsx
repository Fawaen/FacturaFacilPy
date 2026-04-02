import type React from "react"
import { useState } from "react"
import { useQuery } from "@tanstack/react-query"
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from "recharts"
import { getTopProveedores } from "../../api/invoices"

const fmtCurrency = (n: number) =>
  new Intl.NumberFormat("es-PY", { style: "currency", currency: "PYG", maximumFractionDigits: 0 }).format(n)

const fmtCompact = (n: number) => {
  if (n >= 1_000_000_000) return `${(n / 1_000_000_000).toFixed(1)}B`
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`
  if (n >= 1_000) return `${Math.round(n / 1_000)}K`
  return `${Math.round(n)}`
}

const fmt = (d: Date): string => {
  const pad = (n: number) => String(n).padStart(2, "0")
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

const PRIMARY_SHADES = [
  "rgb(98,114,84)",
  "rgb(116,133,101)",
  "rgb(135,153,119)",
  "rgb(154,172,138)",
  "rgb(173,191,158)",
]

const CustomTooltip: React.FC<any> = ({ active, payload }) => {
  if (!active || !payload?.length) return null
  const { count } = payload[0].payload
  return (
    <div className="bg-gray-900 text-white rounded-lg px-2.5 py-1.5 text-xs shadow-lg pointer-events-none">
      <span className="font-bold tabular-nums">{fmtCurrency(payload[0].value)}</span>
      <span className="text-gray-400 ml-1.5">· {count} factura{count !== 1 ? "s" : ""}</span>
    </div>
  )
}

const CustomYAxisTick: React.FC<any> = ({ x, y, payload }) => {
  const label: string = payload.value ?? ""
  const truncated = label.length > 15 ? label.substring(0, 14) + "…" : label
  return (
    <g transform={`translate(${x},${y})`}>
      <text x={0} y={0} dy={4} textAnchor="end" fontSize={11} fill="#6b7280">
        {truncated}
      </text>
    </g>
  )
}

interface TopProveedoresProps {
  startDate: Date | null
  endDate: Date | null
}

const TopProveedores: React.FC<TopProveedoresProps> = ({ startDate, endDate }) => {
  const [tipoOperacion, setTipoOperacion] = useState<"compra" | "venta">("compra")

  const { data: topList = [], isFetching } = useQuery({
    queryKey: ["top-proveedores", tipoOperacion, startDate, endDate],
    queryFn: () =>
      getTopProveedores({
        tipo_operacion: tipoOperacion,
        ...(startDate ? { fecha_desde: fmt(startDate) } : {}),
        ...(endDate   ? { fecha_hasta: fmt(endDate)   } : {}),
      }),
    keepPreviousData: true,
  })

  const top5 = topList.slice(0, 5)

  return (
    <div className="bg-white rounded-2xl border border-gray-200 p-5 flex flex-col">
      {/* Header */}
      <div className="mb-3">
        <h2 className="text-base font-semibold text-gray-900">
          Top {tipoOperacion === "compra" ? "Proveedores" : "Clientes"}
        </h2>
        <p className="text-xs text-gray-400 mt-0.5">Por monto total</p>
      </div>

      {/* Toggle */}
      <div className="flex rounded-xl border border-gray-200 overflow-hidden text-xs w-fit mb-4">
        <button
          onClick={() => setTipoOperacion("compra")}
          className={`px-3 py-1.5 font-medium transition-colors ${
            tipoOperacion === "compra" ? "bg-primary text-white" : "bg-white text-gray-500 hover:bg-gray-50"
          }`}
        >
          Compras
        </button>
        <button
          onClick={() => setTipoOperacion("venta")}
          className={`px-3 py-1.5 font-medium border-l border-gray-200 transition-colors ${
            tipoOperacion === "venta" ? "bg-primary text-white" : "bg-white text-gray-500 hover:bg-gray-50"
          }`}
        >
          Ventas
        </button>
      </div>

      {/* Chart */}
      <div className="flex-1">
        {isFetching ? (
          <div className="h-40 flex items-center justify-center text-sm text-gray-400">Cargando...</div>
        ) : top5.length === 0 ? (
          <div className="h-40 flex items-center justify-center text-sm text-gray-400">
            Sin datos para los filtros seleccionados
          </div>
        ) : (
          <div style={{ height: Math.max(top5.length * 46, 140) }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                layout="vertical"
                data={top5}
                margin={{ top: 0, right: 8, left: 8, bottom: 0 }}
                barCategoryGap="20%"
              >
                <XAxis
                  type="number"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 10, fill: "#9ca3af" }}
                  tickFormatter={fmtCompact}
                />
                <YAxis
                  type="category"
                  dataKey="proveedor"
                  axisLine={false}
                  tickLine={false}
                  tick={<CustomYAxisTick />}
                  width={100}
                />
                <Tooltip content={<CustomTooltip />} cursor={{ fill: "rgba(0,0,0,0.03)" }} />
                <Bar dataKey="total" radius={[0, 4, 4, 0]}>
                  {top5.map((_, i) => (
                    <Cell key={`cell-${i}`} fill={PRIMARY_SHADES[i] ?? PRIMARY_SHADES[4]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </div>
  )
}

export default TopProveedores
