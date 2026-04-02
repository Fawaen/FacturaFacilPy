import type React from "react"
import { useState } from "react"
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts"

interface DonutSegment {
  name: string
  value: number
  color: string
}

interface Props {
  dataCompras: DonutSegment[]
  dataVentas: DonutSegment[]
  isLoading?: boolean
}

const fmtCurrency = (n: number) =>
  new Intl.NumberFormat("es-PY", { style: "currency", currency: "PYG", maximumFractionDigits: 0 }).format(n)

const fmtCompact = (n: number) => {
  if (n >= 1_000_000_000) return `₲${(n / 1_000_000_000).toFixed(1)}B`
  if (n >= 1_000_000) return `₲${(n / 1_000_000).toFixed(1)}M`
  if (n >= 1_000) return `₲${Math.round(n / 1_000)}K`
  return fmtCurrency(n)
}

const CustomTooltip: React.FC<any> = ({ active, payload }) => {
  if (!active || !payload?.length) return null
  const d = payload[0]
  const total = payload[0].payload.total
  const pct = total > 0 ? ((d.value / total) * 100).toFixed(1) : "0"
  return (
    <div className="bg-gray-900 text-white rounded-lg px-2.5 py-1.5 text-xs shadow-lg pointer-events-none">
      <span className="text-gray-400">{d.name} · </span>
      <span className="font-bold tabular-nums">{fmtCurrency(d.value)}</span>
      <span className="text-gray-400 ml-1.5">({pct}%)</span>
    </div>
  )
}

const IvaDonutChart: React.FC<Props> = ({ dataCompras, dataVentas, isLoading = false }) => {
  const [tipo, setTipo] = useState<"compra" | "venta">("venta")
  const data = tipo === "venta" ? dataVentas : dataCompras
  const total = data.reduce((s, d) => s + d.value, 0)
  const dataWithMeta = data.map((d) => ({ ...d, total }))

  return (
    <div className="bg-white rounded-2xl border border-gray-200 p-5 flex flex-col">
      <div className="flex items-start justify-between mb-4">
        <div>
          <h2 className="text-base font-semibold text-gray-900 mb-0.5">Composición IVA</h2>
          <p className="text-xs text-gray-400">Por tasa — período seleccionado</p>
        </div>
        <div className="flex rounded-xl border border-gray-200 overflow-hidden text-xs w-fit shrink-0">
          <button
            onClick={() => setTipo("compra")}
            className={`px-3 py-1.5 font-medium transition-colors ${
              tipo === "compra" ? "bg-primary text-white" : "bg-white text-gray-500 hover:bg-gray-50"
            }`}
          >
            Compras
          </button>
          <button
            onClick={() => setTipo("venta")}
            className={`px-3 py-1.5 font-medium border-l border-gray-200 transition-colors ${
              tipo === "venta" ? "bg-primary text-white" : "bg-white text-gray-500 hover:bg-gray-50"
            }`}
          >
            Ventas
          </button>
        </div>
      </div>

      {isLoading ? (
        <div className="flex-1 flex items-center justify-center h-40 text-sm text-gray-400">
          Cargando...
        </div>
      ) : data.length === 0 || total === 0 ? (
        <div className="flex-1 flex items-center justify-center h-40 text-sm text-gray-400">
          Sin datos para este período
        </div>
      ) : (
        <div className="flex items-center gap-5">
          {/* Donut */}
          <div className="relative shrink-0" style={{ width: 130, height: 130 }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={dataWithMeta}
                  cx="50%"
                  cy="50%"
                  innerRadius={40}
                  outerRadius={60}
                  paddingAngle={3}
                  dataKey="value"
                  strokeWidth={2}
                  stroke="#fff"
                  startAngle={90}
                  endAngle={-270}
                >
                  {dataWithMeta.map((entry, i) => (
                    <Cell key={`cell-${i}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  content={<CustomTooltip />}
                  allowEscapeViewBox={{ x: true, y: true }}
                  position={{ x: 0, y: -36 }}
                />
              </PieChart>
            </ResponsiveContainer>
            {/* Center text */}
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-[10px] text-gray-400 leading-none">Total</span>
              <span className="text-sm font-bold text-gray-900 tabular-nums mt-0.5">
                {fmtCompact(total)}
              </span>
            </div>
          </div>

          {/* Legend with mini bars */}
          <div className="flex-1 space-y-3 min-w-0">
            {dataWithMeta.map((entry) => {
              const pct = total > 0 ? (entry.value / total) * 100 : 0
              return (
                <div key={entry.name}>
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <div
                        className="w-2 h-2 rounded-full shrink-0"
                        style={{ backgroundColor: entry.color }}
                      />
                      <span className="text-xs font-medium text-gray-700 truncate">{entry.name}</span>
                    </div>
                    <span className="text-xs text-gray-400 tabular-nums ml-2 shrink-0">
                      {pct.toFixed(0)}%
                    </span>
                  </div>
                  <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{ width: `${pct}%`, backgroundColor: entry.color }}
                    />
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}

export default IvaDonutChart
