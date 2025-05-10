import type React from "react"

interface StatusBadgeProps {
  status: string
  className?: string
}

const StatusBadge: React.FC<StatusBadgeProps> = ({ status, className = "" }) => {
  let badgeClass = ""
  let displayText = status

  switch (status) {
    case "procesada_ok":
      badgeClass = "bg-green-100 text-green-800"
      displayText = "Procesada"
      break
    case "error_ruc_no_coincide":
      badgeClass = "bg-red-100 text-red-800"
      displayText = "RUC no coincide"
      break
    case "error_lectura":
      badgeClass = "bg-red-100 text-red-800"
      displayText = "Error de lectura"
      break
    case "requiere_revision_manual":
      badgeClass = "bg-yellow-100 text-yellow-800"
      displayText = "Requiere revisión"
      break
    case "pendiente":
      badgeClass = "bg-gray-100 text-gray-800"
      displayText = "Pendiente"
      break
    case "procesando":
      badgeClass = "bg-blue-100 text-blue-800"
      displayText = "Procesando"
      break
    default:
      badgeClass = "bg-gray-100 text-gray-800"
  }

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${badgeClass} ${className}`}
    >
      {displayText}
    </span>
  )
}

export default StatusBadge
