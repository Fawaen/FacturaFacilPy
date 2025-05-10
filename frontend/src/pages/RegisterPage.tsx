"use client"

import type React from "react"
import { useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { useForm } from "react-hook-form"
import toast from "react-hot-toast"
import LandingLayout from "../components/layout/LandingLayout"
import Input from "../components/ui/Input"
import Button from "../components/ui/Button"
import Card from "../components/ui/Card"
import { useAuth } from "../context/AuthContext"

interface RegisterFormData {
  nombre: string
  apellido: string
  email: string
  ruc: string
  password: string
  confirmPassword: string
}

const RegisterPage: React.FC = () => {
  const { register: registerUser } = useAuth()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<RegisterFormData>()

  const password = watch("password")

  const onSubmit = async (data: RegisterFormData) => {
    setLoading(true)
    try {
      // Remove confirmPassword before sending to API
      const { confirmPassword, ...userData } = data

      await registerUser(userData)
      toast.success("Registro exitoso. Ahora puedes iniciar sesión.")
      navigate("/login")
    } catch (error: any) {
      console.error("Error de registro:", error)
      const errorMessage = error.response?.data?.detail || "Error al registrar. Por favor, inténtalo de nuevo."
      toast.error(errorMessage)
    } finally {
      setLoading(false)
    }
  }

  return (
    <LandingLayout>
      <div className="min-h-screen flex flex-col justify-center py-12 sm:px-6 lg:px-8">
        <div className="sm:mx-auto sm:w-full sm:max-w-md">
          <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">Crear una cuenta</h2>
          <p className="mt-2 text-center text-sm text-gray-600">
            ¿Ya tienes una cuenta?{" "}
            <Link to="/login" className="font-medium text-primary hover:text-primary-dark">
              Inicia sesión aquí
            </Link>
          </p>
        </div>

        <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
          <Card>
            <form className="space-y-6" onSubmit={handleSubmit(onSubmit)}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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

              <Input
                label="RUC (formato: XXXXXXX-X)"
                {...register("ruc", {
                  required: "El RUC es requerido",
                  pattern: {
                    value: /^\d{6,8}-\d$/,
                    message: "Formato de RUC inválido. Debe ser XXXXXXX-X",
                  },
                })}
                error={errors.ruc?.message}
              />

              <Input
                label="Contraseña"
                type="password"
                {...register("password", {
                  required: "La contraseña es requerida",
                  minLength: {
                    value: 8,
                    message: "La contraseña debe tener al menos 8 caracteres",
                  },
                })}
                error={errors.password?.message}
              />

              <Input
                label="Confirmar Contraseña"
                type="password"
                {...register("confirmPassword", {
                  required: "Por favor, confirma tu contraseña",
                  validate: (value) => value === password || "Las contraseñas no coinciden",
                })}
                error={errors.confirmPassword?.message}
              />

              <div className="flex items-center">
                <input
                  id="terms"
                  name="terms"
                  type="checkbox"
                  className="h-4 w-4 text-primary focus:ring-primary border-gray-300 rounded"
                  required
                />
                <label htmlFor="terms" className="ml-2 block text-sm text-gray-900">
                  Acepto los{" "}
                  <a href="#" className="font-medium text-primary hover:text-primary-dark">
                    Términos y Condiciones
                  </a>
                </label>
              </div>

              <Button type="submit" variant="primary" fullWidth disabled={loading}>
                {loading ? "Registrando..." : "Registrarse"}
              </Button>
            </form>
          </Card>
        </div>
      </div>
    </LandingLayout>
  )
}

export default RegisterPage
