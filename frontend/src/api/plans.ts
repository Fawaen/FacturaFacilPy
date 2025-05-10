import axios from "./axios"

export const getSubscriptionPlans = async () => {
  const response = await axios.get("/plans")
  return response.data
}
