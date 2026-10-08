import { apiClient } from "./api"
import type { LoginCredentials, RegisterCredentials, TokenResponse, User } from "@/types/auth"

export const authService = {
  async login(credentials: LoginCredentials): Promise<TokenResponse> {
    const formData = new URLSearchParams()
    formData.append("username", credentials.email)
    formData.append("password", credentials.password)

    return apiClient<TokenResponse>("/api/auth/login", {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: formData,
    })
  },

  async register(credentials: RegisterCredentials): Promise<User> {
    return apiClient<User>("/api/auth/register", {
      method: "POST",
      body: JSON.stringify(credentials),
    })
  },

  async getMe(): Promise<User> {
    return apiClient<User>("/api/auth/me")
  },
}
