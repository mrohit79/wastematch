import { api } from './api'
import type { RequestItem } from '../types'

export const requestService = {
  async create(materialId: number, quantity?: number): Promise<RequestItem> {
    const { data } = await api.post<RequestItem>('/requests', { materialId, quantity })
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
  async mine(): Promise<RequestItem[]> {
    const { data } = await api.get<RequestItem[]>('/requests/mine')
    return data
  },
  async incoming(): Promise<RequestItem[]> {
    const { data } = await api.get<RequestItem[]>('/requests/incoming')
    return data
  },
}
