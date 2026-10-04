import { api } from './api'
import type { Category, Condition, Material, RentalPeriod } from '../types'

export interface MaterialInput {
  name: string
  category: Category
  description: string
  quantity: number
  unit: string
  condition: Condition
  location: string
  pickupPreference: string
  offerType: 'FREE' | 'BORROW'
  rentalPeriod?: RentalPeriod | null
  amount?: number | null
  imageUrl?: string | null
}

export interface MaterialFilters {
  category?: Category
  location?: string
  condition?: Condition
  free?: boolean
  search?: string
}

export const materialService = {
  async list(filters: MaterialFilters = {}): Promise<Material[]> {
    const params = Object.fromEntries(
      Object.entries(filters).filter(([, v]) => v !== undefined && v !== '')
    )
    const { data } = await api.get<Material[]>('/materials', { params })
    return data
  },
  async getById(id: number): Promise<Material> {
    const { data } = await api.get<Material>(`/materials/${id}`)
    return data
  },
  async create(payload: MaterialInput): Promise<Material> {
    const { data } = await api.post<Material>('/materials', payload)
    return data
  },
  async update(id: number, payload: MaterialInput): Promise<Material> {
    const { data } = await api.put<Material>(`/materials/${id}`, payload)
    return data
  },
  async remove(id: number): Promise<void> {
    await api.delete(`/materials/${id}`)
  },
  async mine(): Promise<Material[]> {
    const { data } = await api.get<Material[]>('/materials/mine')
    return data
  },
  async save(id: number): Promise<void> {
    await api.post(`/materials/${id}/save`)
  },
  async unsave(id: number): Promise<void> {
    await api.delete(`/materials/${id}/save`)
  },
  async saved(): Promise<Material[]> {
    const { data } = await api.get<Material[]>('/materials/saved')
    return data
  },
  async uploadImage(file: File): Promise<string> {
    const form = new FormData()
    form.append('file', file)
    const { data } = await api.post<{ url: string }>('/uploads/image', form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    return data.url
  },
}
