import type React from "react"
import { useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { useForm } from "react-hook-form"
import toast from "react-hot-toast"
import { useAuth } from "../context/AuthContext"
import { updateUserProfile } from "../api/auth"

interface CompleteProfileFormData {
  ruc: string
}

const CompleteProfilePage: React.FC = () => {
  const { user, refreshUser } = useAuth()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CompleteProfileFormData>()

  const onSubmit = async (data: CompleteProfileFormData) => {
    setLoading(true)
    try {
      await updateUserProfile({ ruc: data.ruc })
      await refreshUser()
      toast.success("Perfil completado exitosamente.")
      navigate("/dashboard")
    } catch (error: any) {
      const errorMessage = error.response?.data?.detail || "Error al guardar el RUC. Inténtalo de nuevo."
      toast.error(errorMessage)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex">
      {/* Left panel */}
      <div
        className="hidden lg:flex lg:w-2/5 flex-col justify-between p-10"
        style={{
          background: "linear-gradient(160deg, rgb(45, 55, 40) 0%, rgb(78, 94, 64) 60%, rgb(98, 114, 84) 100%)",
        }}
      >
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2">
          <div className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
              <polyline points="14 2 14 8 20 8" />
              <line x1="9" y1="13" x2="15" y2="13" />
              <line x1="9" y1="17" x2="13" y2="17" />
            </svg>
          </div>
          <span className="text-white font-bold text-lg">FacturaFacilPY</span>
        </Link>

        {/* Center illustration */}
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <div className="w-32 h-32 bg-white/10 rounded-full flex items-center justify-center mx-auto mb-6">
              <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="1.5">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                <circle cx="12" cy="7" r="4" />
                <path d="M16 11l2 2 4-4" />
              </svg>
            </div>
            <p className="text-white/70 text-sm">Un último paso antes de continuar</p>
          </div>
        </div>

        {/* Quote */}
        <div>
          <blockquote className="text-white text-xl font-semibold leading-snug mb-4">
            "La forma más fácil de gestionar tus facturas y declaraciones fiscales."
          </blockquote>
          <div>
            <p className="text-white font-medium text-sm">FacturaFacilPY</p>
            <p className="text-white/60 text-xs">Sistema de gestión fiscal para Paraguay</p>
          </div>
        </div>
      </div>

      {/* Right panel */}
      <div className="flex-1 flex items-center justify-center px-6 py-12 bg-white">
        <div className="w-full max-w-md">
          {/* Mobile logo */}
          <div className="lg:hidden mb-8 text-center">
            <Link to="/" className="inline-flex items-center gap-2">
              <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5">
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                  <polyline points="14 2 14 8 20 8" />
                </svg>
              </div>
              <span className="text-primary font-bold text-lg">FacturaFacilPY</span>
            </Link>
          </div>

          {/* Greeting */}
          {user?.nombre && (
            <p className="text-sm text-gray-500 mb-1">
              Hola, <span className="font-medium text-gray-700">{user.nombre}</span>
            </p>
          )}

          <h1 className="text-3xl font-bold text-gray-900 mb-2">Completa tu perfil</h1>
          <p className="text-gray-500 text-sm mb-8">
            Necesitamos tu RUC para identificar tus facturas correctamente.
          </p>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            {/* RUC */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                RUC
              </label>
              <input
                type="text"
                placeholder="1234567-1"
                className={`w-full px-4 py-2.5 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 transition ${
                  errors.ruc ? "border-red-400" : "border-gray-300"
                }`}
                {...register("ruc", {
                  required: "El RUC es requerido",
                  pattern: {
                    value: /^\d{6,8}-\d$/,
                    message: "Formato inválido (ej: 1234567-1)",
                  },
                })}
              />
              {errors.ruc ? (
                <p className="mt-1 text-xs text-red-500">{errors.ruc.message}</p>
              ) : (
                <p className="mt-1 text-xs text-gray-400">
                  Formato: entre 6 y 8 dígitos, guion, dígito verificador (ej: 1234567-1)
                </p>
              )}
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 px-4 bg-primary hover:bg-primary-dark text-white font-semibold rounded-lg text-sm transition disabled:opacity-60"
            >
              {loading ? "Guardando..." : "Continuar al dashboard"}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}

export default CompleteProfilePage
