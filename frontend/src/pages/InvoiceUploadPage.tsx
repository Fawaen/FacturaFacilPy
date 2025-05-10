"use client"

import type React from "react"
import { useState } from "react"
import { useNavigate } from "react-router-dom"
import toast from "react-hot-toast"
import MainLayout from "../components/layout/MainLayout"
import Card from "../components/ui/Card"
import FileUploader from "../components/invoices/FileUploader"
import { uploadInvoices } from "../api/invoices"

const InvoiceUploadPage: React.FC = () => {
  const [uploading, setUploading] = useState(false)
  const navigate = useNavigate()

  const handleFilesSelected = async (files: File[]) => {
    setUploading(true)
    try {
      const response = await uploadInvoices(files)
      toast.success(`Se han cargado ${files.length} facturas correctamente`)

      // Redirect to dashboard after successful upload
      navigate("/dashboard")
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

      <Card>
        <div className="mb-6">
          <h2 className="text-lg font-semibold text-primary mb-2">Instrucciones</h2>
          <ul className="list-disc list-inside text-gray-700 space-y-2">
            <li>Puedes subir múltiples facturas a la vez (máximo 10 archivos)</li>
            <li>Formatos aceptados: JPG, PNG, PDF</li>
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
    </MainLayout>
  )
}

export default InvoiceUploadPage
