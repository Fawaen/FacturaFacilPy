import axios from "./axios"

export const uploadInvoices = async (files: File[]) => {
  const formData = new FormData()

  files.forEach((file) => {
    formData.append("files", file)
  })

  const response = await axios.post("/invoices/upload", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  })

  return response.data
}

export const getInvoices = async (params: any = {}) => {
  const response = await axios.get("/invoices", { params })
  return response.data
}

export const getInvoice = async (invoiceId: number) => {
  const response = await axios.get(`/invoices/${invoiceId}`)
  return response.data
}

export const getInvoiceForEdit = async (invoiceId: number) => {
  const response = await axios.get(`/invoices/${invoiceId}/edit`)
  return response.data
}

export const updateInvoice = async (invoiceId: number, data: any) => {
  const response = await axios.put(`/invoices/${invoiceId}`, data)
  return response.data
}

export const deleteInvoice = async (invoiceId: number) => {
  const response = await axios.delete(`/invoices/${invoiceId}`)
  return response.data
}

export const getInvoiceFile = async (invoiceId: number) => {
  const response = await axios.get(`/invoices/file/${invoiceId}`, {
    responseType: "blob",
  })
  return response.data
}
