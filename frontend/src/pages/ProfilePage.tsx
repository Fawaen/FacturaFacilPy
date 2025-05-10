"use client"

import type React from "react"
import { useState } from "react"
import { useForm } from "react-hook-form"
import toast from "react-hot-toast"
import MainLayout from "../components/layout/MainLayout"
import Card from "../components/ui/Card"
import Input from "../components/ui/Input"
import Button from "../components/ui/Button"
import { useAuth } from "../context/AuthContext"
import { updateUserProfile } from "../api/auth"

interface ProfileFormData {
  nombre: string
  apellido: string
  email: string
}

const ProfilePage: React.FC = () => {
  const { user, logout } = useAuth()
  const [loading, setLoading] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ProfileFormData>({
    defaultValues: {
      nombre: user?.nombre || "",
      apellido: user?.apellido || "",
      email: user?.email || "",
    },
  })

  const onSubmit = async (data: ProfileFormData) => {
    setLoading(true)
    try {
      await updateUserProfile(data)
      toast.success("Perfil actualizado correctamente")
      // Reload page to get updated user data
      window.location.reload()
    } catch (error: any) {
      console.error("Error al actualizar perfil:", error)
      const errorMessage =
        error.response?.data?.detail || "Error al actualizar el perfil. Por favor, inténtalo de nuevo."
      toast.error(errorMessage)
    } finally {
      setLoading(false)
    }
  }

  const handleLogout = () => {
    logout()
    window.location.href = "/login"
  }

  return (
    <MainLayout>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Mi Perfil</h1>
        <p className="text-gray-600">Gestiona tu información personal</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-2">
          <Card>
            <h2 className="text-xl font-bold text-primary mb-6">Información Personal</h2>
            <form onSubmit={handleSubmit(onSubmit)}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <Input
                  label="Nombre"
                  {...register("nombre", {
                    required: "El nombre es requerido",
                  })}
                  error={errors.nombre?.message}
                />

                <Input
                  label="Apellido"
                  {...register("apellido", {
                    required: "El apellido es requerido",
                  })}
                  error={errors.apellido?.message}
                />
              </div>

              <Input
                label="Correo Electrónico"
                type="email"
                {...register("email", {
                  required: "El correo electrónico es requerido",
                  pattern: {
                    value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                    message: "Dirección de correo electrónico inválida",
                  },
                })}
                error={errors.email?.message}
              />

              <div className="mt-6">
                <Button type="submit" variant="primary" disabled={loading}>
                  {loading ? "Guardando..." : "Guardar Cambios"}
                </Button>
              </div>
            </form>
          </Card>
        </div>

        <div>
          <Card>
            <h2 className="text-xl font-bold text-primary mb-6">Detalles de la Cuenta</h2>
            <div className="space-y-4">
              <div>
                <h3 className="text-sm font-medium text-gray-500">RUC</h3>
                <p className="mt-1 text-lg">{user?.ruc || "No disponible"}</p>
              </div>
              <div>
                <h3 className="text-sm font-medium text-gray-500">Plan de Suscripción</h3>
                <p className="mt-1 text-lg">{user?.plan_suscripcion_id ? "Plan Activo" : "Sin plan activo"}</p>
              </div>
              <div>
                <h3 className="text-sm font-medium text-gray-500">Estado de la Cuenta</h3>
                <p className="mt-1 text-lg">{user?.activo ? "Activa" : "Inactiva"}</p>
              </div>
            </div>
            <div className="mt-6 pt-6 border-t border-gray-light">
              <Button variant="outline" onClick={handleLogout} fullWidth>
                Cerrar Sesión
              </Button>
            </div>
          </Card>
        </div>
      </div>
    </MainLayout>
  )
}

export default ProfilePage
