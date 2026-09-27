import { api } from './api'
import type { Category, Condition, Requirement } from '../types'

export interface RequirementInput {
  material: string
  category: Category
  quantity: number
  unit: string
  minimumCondition: Condition
  location: string
  description: string
}

export const requirementService = {
  async create(payload: RequirementInput): Promise<Requirement> {
    const { data } = await api.post<Requirement>('/requirements', payload)
    return data
  },
  async mine(): Promise<Requirement[]> {
    const { data } = await api.get<Requirement[]>('/requirements/mine')
    return data
  },
  async getById(id: number): Promise<Requirement> {
    const { data } = await api.get<Requirement>(`/requirements/${id}`)
    return data
  },
}
