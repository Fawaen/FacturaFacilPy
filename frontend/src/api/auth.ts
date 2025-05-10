import axios from "./axios"

export const loginUser = async (email: string, password: string) => {
  const formData = new FormData()
  formData.append("username", email)
  formData.append("password", password)

  const response = await axios.post("/auth/token", formData)
  return response.data
}

export const registerUser = async (userData: any) => {
  const response = await axios.post("/auth/register", userData)
  return response.data
}

export const getCurrentUser = async () => {
  const response = await axios.get("/users/me")
  return response.data
}

export const updateUserProfile = async (userData: any) => {
  const response = await axios.put("/users/me", userData)
  return response.data
}
