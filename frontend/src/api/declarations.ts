import axios from "./axios"

export const getDeclarationSummary = async (year: number, month: number) => {
  const response = await axios.get(`/declarations/${year}/${month}/summary`)
  return response.data
}

export const downloadDeclarationExcel = async (year: number, month: number) => {
  const response = await axios.get(`/declarations/${year}/${month}/excel`, {
    responseType: "blob",
  })

  // Create a download link and trigger it
  const url = window.URL.createObjectURL(new Blob([response.data]))
  const link = document.createElement("a")
  link.href = url
  link.setAttribute("download", `declaracion_iva_${year}_${month}.xlsx`)
  document.body.appendChild(link)
  link.click()
  link.remove()

  return response.data
}
