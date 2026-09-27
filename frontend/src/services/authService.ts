import { api } from './api'
import type { AuthUser, UserType } from '../types'

export interface RegisterPayload {
  name: string
  email: string
  password: string
  userType: UserType
  location: string
}

export interface LoginPayload {
  email: string
  password: string
}

interface AuthResponseDto {
  token: string
  userId: number
  name: string
  email: string
  userType: UserType
  location: string
}

function toAuthUser(dto: AuthResponseDto): AuthUser {
  return {
    token: dto.token,
    userId: dto.userId,
    name: dto.name,
    email: dto.email,
    userType: dto.userType,
    location: dto.location,
  }
}

export const authService = {
  async register(payload: RegisterPayload): Promise<AuthUser> {
    const { data } = await api.post<AuthResponseDto>('/auth/register', payload)
    return toAuthUser(data)
  },
  async login(payload: LoginPayload): Promise<AuthUser> {
    const { data } = await api.post<AuthResponseDto>('/auth/login', payload)
    return toAuthUser(data)
  },
}
