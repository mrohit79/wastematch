import { api } from './api'
import type { MatchResult } from '../types'

export const matchService = {
  async recommended(requirementId: number): Promise<MatchResult[]> {
    const { data } = await api.get<MatchResult[]>('/matches/recommended', {
      params: { requirementId },
    })
    return data
  },
}
