import axios from "axios"

const RAW_API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000"
const API_BASE_URL = RAW_API_URL.replace(/\/+$/, "")

export class ApiError extends Error {
  status: number
  detail: string

  constructor(status: number, detail: string) {
    super(detail)
    this.name = "ApiError"
    this.status = status
    this.detail = detail
  }
}

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
})

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem("token")
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

apiClient.interceptors.response.use(
  (response) => {
    return response.data
  },
  (error) => {
    let errorMessage = "An unexpected error occurred"
    let status = 500

    if (error.response) {
      status = error.response.status
      const errorData = error.response.data
      errorMessage =
        errorData?.detail ||
        errorData?.message ||
        error.response.statusText ||
        errorMessage
    } else if (error.request) {
      errorMessage = "No response received from the server"
    } else {
      errorMessage = error.message
    }

    return Promise.reject(new ApiError(status, errorMessage))
  }
)
