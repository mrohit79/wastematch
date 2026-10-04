import { api } from './api'
import type { FulfillmentType, RequestItem } from '../types'

export interface RequestInput {
  materialId: number
  quantity: number
  fulfillmentType: FulfillmentType
  fulfillmentDetails: string
  rentalDuration?: number
}

export const requestService = {
  async create(payload: RequestInput): Promise<RequestItem> {
    const { data } = await api.post<RequestItem>('/requests', payload)
    return data
  },
  async accept(id: number): Promise<RequestItem> {
    const { data } = await api.put<RequestItem>(`/requests/${id}/accept`)
    return data
  },
  async decline(id: number): Promise<RequestItem> {
    const { data } = await api.put<RequestItem>(`/requests/${id}/decline`)
    return data
  },
  async complete(id: number): Promise<RequestItem> {
    const { data } = await api.put<RequestItem>(`/requests/${id}/complete`)
    return data
  },
  async requestReturn(id: number): Promise<RequestItem> {
    const { data } = await api.put<RequestItem>(`/requests/${id}/return`)
    return data
  },
  async confirmReturn(id: number): Promise<RequestItem> {
    const { data } = await api.put<RequestItem>(`/requests/${id}/confirm-return`)
    return data
  },
  async mine(): Promise<RequestItem[]> {
    const { data } = await api.get<RequestItem[]>('/requests/mine')
    return data
  },
  async incoming(): Promise<RequestItem[]> {
    const { data } = await api.get<RequestItem[]>('/requests/incoming')
    return data
  },
}
