import React from "react"

import { GoogleOAuthProvider } from "@react-oauth/google"
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from "react-router-dom"
import { Toaster } from "react-hot-toast"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { AuthProvider, useAuth } from "./context/AuthContext"

// Pages
import LoginPage from "./pages/LoginPage"
import RegisterPage from "./pages/RegisterPage"
import CompleteProfilePage from "./pages/CompleteProfilePage"
import DashboardPage from "./pages/DashboardPage"
import InvoiceUploadPage from "./pages/InvoiceUploadPage"
import InvoiceManagementPage from "./pages/InvoiceManagementPage"
import ProfilePage from "./pages/ProfilePage"
import HelpPage from "./pages/HelpPage"
import NotFoundPage from "./pages/NotFoundPage"
import JobsPage from "./pages/JobsPage"

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
})

interface ProtectedRouteProps {
  children: React.ReactNode
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children }) => {
  const { isAuthenticated, loading, user } = useAuth()
  const location = useLocation()

  if (loading) {
    return <div className="flex items-center justify-center min-h-screen">Cargando...</div>
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" />
  }

  if (!user?.ruc && location.pathname !== "/complete-profile") {
    return <Navigate to="/complete-profile" />
  }

  return <>{children}</>
}

const AppRoutes: React.FC = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/" element={<Navigate to="/login" />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/complete-profile" element={<ProtectedRoute><CompleteProfilePage /></ProtectedRoute>} />
          <Route path="/dashboard" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
          <Route path="/upload" element={<ProtectedRoute><InvoiceUploadPage /></ProtectedRoute>} />
          <Route path="/invoices/:year/:month" element={<ProtectedRoute><InvoiceManagementPage /></ProtectedRoute>} />
          <Route path="/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
          <Route path="/help" element={<ProtectedRoute><HelpPage /></ProtectedRoute>} />
          <Route path="/jobs" element={<ProtectedRoute><JobsPage /></ProtectedRoute>} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Router>
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: { background: "#FFFFFF", color: "#333333", border: "1px solid #DDDDDD" },
          success: { style: { border: "1px solid #627254", borderLeft: "4px solid #627254" } },
          error: { style: { border: "1px solid #E53E3E", borderLeft: "4px solid #E53E3E" } },
        }}
      />
    </AuthProvider>
  </QueryClientProvider>
)

const App: React.FC = () => {
  const googleClientId = process.env.REACT_APP_GOOGLE_CLIENT_ID

  if (googleClientId) {
    return (
      <GoogleOAuthProvider clientId={googleClientId}>
        <AppRoutes />
      </GoogleOAuthProvider>
    )
  }

  return <AppRoutes />
}

export default App
