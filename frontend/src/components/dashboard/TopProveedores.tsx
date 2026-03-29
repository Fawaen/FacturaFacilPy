import type React from "react"
import { useState } from "react"
import { useQuery } from "@tanstack/react-query"
import DatePicker from "react-datepicker"
import "react-datepicker/dist/react-datepicker.css"
import { Calendar } from "lucide-react"
import Card from "../ui/Card"
import { getTopProveedores } from "../../api/invoices"


const formatCurrency = (amount: number) =>
  new Intl.NumberFormat("es-PY", { style: "currency", currency: "PYG", maximumFractionDigits: 0 }).format(amount)

const fmt = (d: Date): string => {
  const pad = (n: number) => String(n).padStart(2, "0")
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

// Default: first day to last day of last month
const now = new Date()
const defaultStart = new Date(now.getFullYear(), now.getMonth() - 1, 1)
const defaultEnd = new Date(now.getFullYear(), now.getMonth(), 0)

const TopProveedores: React.FC = () => {
  const [startDate, setStartDate] = useState<Date | null>(defaultStart)
  const [endDate, setEndDate] = useState<Date | null>(defaultEnd)
  const [tipoOperacion, setTipoOperacion] = useState<"compra" | "venta">("compra")

  const { data: topList = [], isFetching } = useQuery({
    queryKey: ["top-proveedores", tipoOperacion, startDate, endDate],
    queryFn: () =>
      getTopProveedores({
        tipo_operacion: tipoOperacion,
        ...(startDate ? { fecha_desde: fmt(startDate) } : {}),
        ...(endDate ? { fecha_hasta: fmt(endDate) } : {}),
      }),
    keepPreviousData: true,
  })

  const maxAmount = topList[0]?.total || 1

  return (
    <Card>
      {/* Header row: title + date pill + calendar icon */}
      <div className="flex items-center justify-between mb-2">
        <h2 className="text-xl font-bold text-gray-900">Top Proveedores</h2>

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
          customInput={
            <button className="flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-gray-300 bg-white hover:bg-gray-50 text-xs text-gray-600 transition-colors">
              <Calendar size={13} className="text-primary shrink-0" />
              <span>
                {startDate ? startDate.toLocaleDateString("es-PY", { day: "2-digit", month: "2-digit", year: "2-digit" }) : "--/--/--"}
                {" - "}
                {endDate ? endDate.toLocaleDateString("es-PY", { day: "2-digit", month: "2-digit", year: "2-digit" }) : "--/--/--"}
              </span>
            </button>
          }
          popperPlacement="bottom-end"
        />
      </div>

      {/* Compras / Ventas toggle below title */}
      <div className="flex rounded-md border border-gray-300 overflow-hidden text-sm w-fit mb-4">
        <button
          onClick={() => setTipoOperacion("compra")}
          className={`px-3 py-1 ${tipoOperacion === "compra" ? "bg-primary text-white" : "bg-white text-gray-600 hover:bg-gray-50"}`}
        >
          Compras
        </button>
        <button
          onClick={() => setTipoOperacion("venta")}
          className={`px-3 py-1 border-l border-gray-300 ${tipoOperacion === "venta" ? "bg-primary text-white" : "bg-white text-gray-600 hover:bg-gray-50"}`}
        >
          Ventas
        </button>
      </div>

      {/* List */}
      {isFetching ? (
        <div className="py-8 text-center text-gray-500 text-sm">Cargando proveedores...</div>
      ) : topList.length === 0 ? (
        <div className="py-8 text-center text-gray-500 text-sm">No hay datos para los filtros seleccionados.</div>
      ) : (
        <div className="max-h-[400px] overflow-y-auto -mx-1 px-1">
          {topList.map((item, index) => {
            const barWidth = Math.max(3, (item.total / maxAmount) * 100)
            return (
              <div
                key={item.proveedor}
                className="flex items-center gap-2 py-1.5 hover:bg-gray-50 rounded border-b border-gray-100 last:border-0"
              >
                <span className="w-5 text-xs font-semibold text-gray-400 shrink-0 text-right">{index + 1}</span>
                <span className="flex-1 min-w-0 text-xs text-gray-800 truncate" title={item.proveedor}>
                  {item.proveedor}
                </span>
                <div className="flex items-center gap-2 w-40 shrink-0">
                  <div className="flex-1 bg-gray-100 rounded-sm h-4 overflow-hidden">
                    <div className="h-full bg-primary rounded-sm" style={{ width: `${barWidth}%` }} />
                  </div>
                  <span className="text-xs font-semibold text-gray-700 shrink-0 w-20 text-right">
                    {formatCurrency(item.total)}
                  </span>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </Card>
  )
}

export default TopProveedores
