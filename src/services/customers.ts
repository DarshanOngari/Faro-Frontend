import { apiClient } from "./api"
import type { PriorityQueueResponse, CustomerQuickViewData, CustomerFullProfileData } from "@/types/customer"

export interface FetchPriorityQueueParams {
  search?: string
  risk_level?: string
  limit?: number
  offset?: number
}

export const customersService = {
  async getPriorityQueue(params: FetchPriorityQueueParams = {}): Promise<PriorityQueueResponse> {
    const query = new URLSearchParams()
    if (params.search) {
      query.append("search", params.search)
    }
    if (params.risk_level && params.risk_level.toLowerCase() !== "all") {
      query.append("risk_level", params.risk_level)
    }
    if (params.limit !== undefined) {
      query.append("limit", params.limit.toString())
    }
    if (params.offset !== undefined) {
      query.append("offset", params.offset.toString())
    }

    const queryString = query.toString()
    const endpoint = queryString
      ? `/api/customers/priority-queue?${queryString}`
      : "/api/customers/priority-queue"
    return apiClient.get<unknown, PriorityQueueResponse>(endpoint)
  },

  async getQuickView(customerId: string): Promise<CustomerQuickViewData> {
    return apiClient.get<unknown, CustomerQuickViewData>(
      `/api/customers/${encodeURIComponent(customerId)}/quick-view`
    )
  },

  async getFullProfile(customerId: string): Promise<CustomerFullProfileData> {
    return apiClient.get<unknown, CustomerFullProfileData>(
      `/api/customers/${encodeURIComponent(customerId)}/profile`
    )
  },
}
