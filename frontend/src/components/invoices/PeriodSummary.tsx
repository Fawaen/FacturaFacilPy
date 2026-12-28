"use client"

import type React from "react"
import type { DeclarationSummary } from "../../types"
import Card from "../ui/Card"
import Button from "../ui/Button"

interface PeriodSummaryProps {
  summary: DeclarationSummary
  onGenerateExcel: () => void
  loading?: boolean
}

const PeriodSummary: React.FC<PeriodSummaryProps> = ({ summary, onGenerateExcel, loading = false }) => {
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("es-PY", {
      style: "currency",
      currency: "PYG",
      minimumFractionDigits: 0,
    }).format(amount)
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

  return (
    <Card className="mb-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-4">
        <h2 className="text-xl font-bold text-primary">
          Resumen: {getMonthName(summary.mes_fiscal)} {summary.anio_fiscal}
        </h2>
        {(summary.total_facturas_compra + summary.total_facturas_venta) > 0 && (
          <Button onClick={onGenerateExcel} disabled={loading} className="mt-2 md:mt-0">
            {loading ? "Generando..." : "Generar Excel para DNIT"}
          </Button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <h3 className="text-lg font-semibold text-secondary mb-3">Compras</h3>
          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="text-gray-600">Total Facturas:</span>
              <span className="font-medium">{summary.total_facturas_compra}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Monto Total:</span>
              <span className="font-medium">{formatCurrency(summary.total_monto_compras)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">IVA 10%:</span>
              <span className="font-medium">{formatCurrency(summary.total_iva_10_compras)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">IVA 5%:</span>
              <span className="font-medium">{formatCurrency(summary.total_iva_5_compras)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Exentas:</span>
              <span className="font-medium">{formatCurrency(summary.total_exenta_compras)}</span>
            </div>
          </div>
        </div>

        <div>
          <h3 className="text-lg font-semibold text-secondary mb-3">Ventas</h3>
          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="text-gray-600">Total Facturas:</span>
              <span className="font-medium">{summary.total_facturas_venta}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Monto Total:</span>
              <span className="font-medium">{formatCurrency(summary.total_monto_ventas)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">IVA 10%:</span>
              <span className="font-medium">{formatCurrency(summary.total_iva_10_ventas)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">IVA 5%:</span>
              <span className="font-medium">{formatCurrency(summary.total_iva_5_ventas)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Exentas:</span>
              <span className="font-medium">{formatCurrency(summary.total_exenta_ventas)}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-6 pt-4 border-t border-gray-light">
        <h3 className="text-lg font-semibold text-primary mb-3">Saldo IVA</h3>
        {(() => {
          const net10 = summary.total_iva_10_ventas - summary.total_iva_10_compras
          const net5 = summary.total_iva_5_ventas - summary.total_iva_5_compras
          return (
            <>
              <div className="flex justify-between">
                <span className="text-gray-600">{net10 > 0 ? "IVA 10% a Pagar:" : "Crédito Fiscal 10%:"}</span>
                <span className={`font-medium ${net10 > 0 ? "text-red-600" : "text-green-600"}`}>
                  {formatCurrency(Math.abs(net10))}
                </span>
              </div>
              <div className="flex justify-between mt-2">
                <span className="text-gray-600">{net5 > 0 ? "IVA 5% a Pagar:" : "Crédito Fiscal 5%:"}</span>
                <span className={`font-medium ${net5 > 0 ? "text-red-600" : "text-green-600"}`}>
                  {formatCurrency(Math.abs(net5))}
                </span>
              </div>
            </>
          )
        })()}
      </div>
    </Card>
  )
}

export default PeriodSummary
