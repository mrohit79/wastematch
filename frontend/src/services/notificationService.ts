import { api } from './api'
import type { NotificationItem } from '../types'

export const notificationService = {
  async list(): Promise<NotificationItem[]> {
    const { data } = await api.get<NotificationItem[]>('/notifications')
    return data
  },
  async unreadCount(): Promise<number> {
    const { data } = await api.get<{ count: number }>('/notifications/unread-count')
    return data.count
  },
  async markAsRead(id: number): Promise<NotificationItem> {
    const { data } = await api.put<NotificationItem>(`/notifications/${id}/read`)
    return data
  },
}
