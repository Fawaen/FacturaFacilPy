"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { Link } from "react-router-dom"
import { useQuery } from "@tanstack/react-query"
import toast from "react-hot-toast"
import MainLayout from "../components/layout/MainLayout"
import Card from "../components/ui/Card"
import Button from "../components/ui/Button"
import PeriodCard from "../components/dashboard/PeriodCard"
import TopProveedores from "../components/dashboard/TopProveedores"
import { getInvoices } from "../api/invoices"
import type { Invoice } from "../types"

const CARDS_PER_PAGE = 3

const DashboardPage: React.FC = () => {
  const [periods, setPeriods] = useState<{ year: number; month: number; totalInvoices: number; totalAmount: number }[]>(
    [],
  )
  const [periodPage, setPeriodPage] = useState(0)

  const { data: invoices, isLoading, error } = useQuery(["invoices"], () => getInvoices())

  useEffect(() => {
    if (invoices) {
      // Group invoices by period (year and month)
      const periodMap = new Map<string, { year: number; month: number; invoices: Invoice[] }>()

      invoices.forEach((invoice: Invoice) => {
        if (invoice.anio_fiscal && invoice.mes_fiscal) {
          const key = `${invoice.anio_fiscal}-${invoice.mes_fiscal}`
          if (!periodMap.has(key)) {
            periodMap.set(key, {
              year: invoice.anio_fiscal,
              month: invoice.mes_fiscal,
              invoices: [],
            })
          }
          periodMap.get(key)?.invoices.push(invoice)
        }
      })

      // Convert map to array and calculate totals
      const periodArray = Array.from(periodMap.values()).map((period) => {
        const validInvoices = period.invoices.filter((inv) => inv.estado_procesamiento === "procesada_ok")

        const totalAmount = validInvoices.reduce((sum, inv) => sum + (parseFloat(inv.monto_total_extraido as any) || 0), 0)
        return {
          year: period.year,
          month: period.month,
          totalInvoices: validInvoices.length,
          totalAmount,
        }
      })

      // Sort by year and month (descending)
      periodArray.sort((a, b) => {
        if (a.year !== b.year) return b.year - a.year
        return b.month - a.month
      })

      setPeriods(periodArray)
    }
  }, [invoices])

  if (error) {
    toast.error("Error al cargar los datos. Por favor, intenta de nuevo más tarde.")
  }

  // Get current month and year
  const currentDate = new Date()
  const currentMonth = currentDate.getMonth() + 1 // JavaScript months are 0-indexed
  const currentYear = currentDate.getFullYear()

  // Check if we have data for the current month
  const hasCurrentMonthData = periods.some((period) => period.year === currentYear && period.month === currentMonth)

  return (
    <MainLayout>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-600">Bienvenido a FacturaSimplePY</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <Card>
          <div className="flex flex-col h-full">
            <h3 className="text-lg font-semibold text-primary mb-2">Facturas Procesadas</h3>
            <div className="text-3xl font-bold mb-2">
              {isLoading ? (
                <span className="text-gray-400">Cargando...</span>
              ) : (
                invoices?.filter((inv: Invoice) => inv.estado_procesamiento === "procesada_ok").length || 0
              )}
            </div>
            <p className="text-sm text-gray-600 mb-4">Total de facturas procesadas correctamente</p>
            <div className="mt-auto">
              <Link to="/upload">
                <Button variant="primary" fullWidth>
                  Cargar Facturas
                </Button>
              </Link>
            </div>
          </div>
        </Card>

        <Card>
          <div className="flex flex-col h-full">
            <h3 className="text-lg font-semibold text-primary mb-2">Período Actual</h3>
            <div className="text-3xl font-bold mb-2">
              {currentMonth}/{currentYear}
            </div>
            <p className="text-sm text-gray-600 mb-4">
              {hasCurrentMonthData
                ? `${
                    periods.find((p) => p.year === currentYear && p.month === currentMonth)?.totalInvoices || 0
                  } facturas procesadas`
                : "Sin facturas para este período"}
            </p>
            <div className="mt-auto">
              {isLoading ? (
                <Button variant="outline" fullWidth disabled>
                  Cargando...
                </Button>
              ) : hasCurrentMonthData ? (
                <Link to={`/invoices/${currentYear}/${currentMonth}`}>
                  <Button variant="outline" fullWidth>
                    Ver Período Actual
                  </Button>
                </Link>
              ) : null}
            </div>
          </div>
        </Card>

        <Card>
          <div className="flex flex-col h-full">
            <h3 className="text-lg font-semibold text-primary mb-2">Facturas Pendientes</h3>
            <div className="text-3xl font-bold mb-2">
              {isLoading ? (
                <span className="text-gray-400">Cargando...</span>
              ) : (
                invoices?.filter(
                  (inv: Invoice) =>
                    inv.estado_procesamiento === "pendiente" || inv.estado_procesamiento === "procesando",
                ).length || 0
              )}
            </div>
            <p className="text-sm text-gray-600 mb-4">Facturas en proceso de extracción de datos</p>
            <div className="mt-auto">
              <Button variant="outline" fullWidth onClick={() => window.location.reload()} disabled={isLoading}>
                {isLoading ? "Actualizando..." : "Actualizar Estado"}
              </Button>
            </div>
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 items-start">
        {/* Left: Períodos Fiscales (3/5 width) */}
        <div className="lg:col-span-3">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-xl font-bold text-gray-900">Períodos Fiscales</h2>
              <p className="text-gray-600 text-sm">Selecciona un período para ver y gestionar sus facturas</p>
            </div>
            {periods.length > CARDS_PER_PAGE && (
              <div className="flex gap-2">
                <button
                  onClick={() => setPeriodPage((p) => Math.max(0, p - 1))}
                  disabled={periodPage === 0}
                  className="w-8 h-8 flex items-center justify-center rounded border border-gray-300 text-gray-600 hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  ‹
                </button>
                <button
                  onClick={() => setPeriodPage((p) => Math.min(Math.ceil(periods.length / CARDS_PER_PAGE) - 1, p + 1))}
                  disabled={periodPage >= Math.ceil(periods.length / CARDS_PER_PAGE) - 1}
                  className="w-8 h-8 flex items-center justify-center rounded border border-gray-300 text-gray-600 hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  ›
                </button>
              </div>
            )}
          </div>

          {isLoading ? (
            <div className="text-center py-12">
              <p className="text-gray-500">Cargando períodos fiscales...</p>
            </div>
          ) : periods.length === 0 ? (
            <Card>
              <div className="text-center py-8">
                <h3 className="text-lg font-medium text-gray-900 mb-2">No hay períodos fiscales disponibles</h3>
                <p className="text-gray-600 mb-6">Comienza cargando tus facturas para crear tu primer período fiscal.</p>
                <Link to="/upload">
                  <Button variant="primary">Cargar Facturas</Button>
                </Link>
              </div>
            </Card>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {periods
                .slice(periodPage * CARDS_PER_PAGE, periodPage * CARDS_PER_PAGE + CARDS_PER_PAGE)
                .map((period) => (
                  <PeriodCard
                    key={`${period.year}-${period.month}`}
                    year={period.year}
                    month={period.month}
                    totalInvoices={period.totalInvoices}
                    totalAmount={period.totalAmount}
                  />
                ))}
            </div>
          )}
        </div>

        {/* Right: Top Proveedores (2/5 width) */}
        <div className="lg:col-span-2">
          <TopProveedores />
        </div>
      </div>
    </MainLayout>
  )
}

export default DashboardPage
