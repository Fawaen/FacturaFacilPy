"use client"

import type React from "react"
import { createContext, useContext, useState, useEffect } from "react"
import { loginUser, registerUser, getCurrentUser, loginWithOAuth as oauthLogin } from "../api/auth"
import type { User } from "../types"

interface AuthContextType {
  user: User | null
  isAuthenticated: boolean
  loading: boolean
  login: (email: string, password: string) => Promise<void>
  loginWithOAuth: (provider: string, accessToken: string) => Promise<void>
  register: (userData: any) => Promise<void>
  logout: () => void
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  isAuthenticated: false,
  loading: true,
  login: async () => {},
  loginWithOAuth: async () => {},
  register: async () => {},
  logout: () => {},
})

export const useAuth = () => useContext(AuthContext)

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const initAuth = async () => {
      const token = localStorage.getItem("token")
      if (token) {
        try {
          const userData = await getCurrentUser()
          setUser(userData)
        } catch (error) {
          console.error("Error fetching user data:", error)
          localStorage.removeItem("token")
        }
      }
      setLoading(false)
    }
    initAuth()
  }, [])

  const login = async (email: string, password: string) => {
    const { access_token } = await loginUser(email, password)
    localStorage.setItem("token", access_token)
    const userData = await getCurrentUser()
    setUser(userData)
  }

  const loginWithOAuth = async (provider: string, accessToken: string) => {
    const { access_token } = await oauthLogin(provider, accessToken)
    localStorage.setItem("token", access_token)
    const userData = await getCurrentUser()
    setUser(userData)
  }

  const register = async (userData: any) => {
    await registerUser(userData)
  }

  const logout = () => {
    localStorage.removeItem("token")
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, isAuthenticated: !!user, loading, login, loginWithOAuth, register, logout }}>
      {children}
    </AuthContext.Provider>
  )
}
