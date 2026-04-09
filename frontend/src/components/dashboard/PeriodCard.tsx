import type React from "react"
import { Link } from "react-router-dom"
import Card from "../ui/Card"

interface PeriodCardProps {
  year: number
  month: number
  totalInvoices: number
  totalAmount: number
  errorCount: number
  ivaNet: number
}

const PeriodCard: React.FC<PeriodCardProps> = ({ year, month, totalInvoices, totalAmount, errorCount, ivaNet }) => {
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

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("es-PY", {
      style: "currency",
      currency: "PYG",
      minimumFractionDigits: 0,
    }).format(amount)
  }

  return (
    <Link to={`/invoices/${year}/${month}`} className="block">
      <Card className="h-full transition-transform hover:scale-105 hover:shadow-lg">
        <div className="flex flex-col h-full">
          <div className="flex-grow">
            <h3 className="text-lg font-semibold text-primary">
              {getMonthName(month)} {year}
            </h3>
            <div className="mt-2 space-y-1">
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Facturas:</span>
                <span className="font-medium">{totalInvoices}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Total:</span>
                <span className="font-medium">{formatCurrency(totalAmount)}</span>
              </div>
              <div className="flex justify-between pt-1 border-t border-gray-100">
                <span className="text-sm text-gray-600">
                  {ivaNet > 0 ? "IVA a Pagar:" : "Crédito Fiscal:"}
                </span>
                <span className={`font-medium text-sm ${ivaNet > 0 ? "text-red-500" : "text-green-600"}`}>
                  {formatCurrency(Math.abs(ivaNet))}
                </span>
              </div>
              {errorCount > 0 && (
                <div className="flex justify-between">
                  <span className="text-sm text-red-500">Con error:</span>
                  <span className="font-medium text-red-500">{errorCount}</span>
                </div>
              )}
            </div>
          </div>
          <div className="mt-4 pt-2 border-t border-gray-light text-right">
            <span className="text-sm text-primary font-medium">Ver detalles →</span>
          </div>
        </div>
      </Card>
    </Link>
  )
}

export default PeriodCard
