import axios from "./axios"

export const getDeclarationSummary = async (year: number, month: number) => {
  const response = await axios.get(`/declarations/${year}/${month}/summary`)
  return response.data
}

export const downloadDeclarationExcel = async (year: number, month: number) => {
  try {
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
  } catch (error: any) {
    // When responseType is "blob", axios error responses are also blobs — parse them back to JSON
    if (error.response?.data instanceof Blob) {
      const text = await error.response.data.text()
      let detail = "Error al descargar la declaración"
      try {
        const json = JSON.parse(text)
        if (json.detail) detail = json.detail
      } catch {
        // not JSON, keep default message
      }
      throw new Error(detail)
    }
    throw error
  }
}
