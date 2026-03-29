import axios from "./axios"

export const getJobs = async () => {
  const response = await axios.get("/jobs")
  return response.data
}

export const getJob = async (jobId: number) => {
  const response = await axios.get(`/jobs/${jobId}`)
  return response.data
}
