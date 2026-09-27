import { api } from './api'
import type { DashboardStats, Profile } from '../types'

export const profileService = {
  async get(): Promise<Profile> {
    const { data } = await api.get<Profile>('/profile')
    return data
  },
  async dashboardStats(): Promise<DashboardStats> {
    const { data } = await api.get<DashboardStats>('/profile/dashboard-stats')
    return data
  },
}
