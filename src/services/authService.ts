import api from '@/utils/api'
import type { LoginRequest, LoginResponse, User } from '@/types/auth'

export const authService = {
  login: async (credentials: LoginRequest): Promise<LoginResponse> => {
    const response = await api.post('/auth/token/', credentials)
    return response.data
  },

  logout: async (): Promise<void> => {
    await api.post('/auth/logout/')
  },

  getMe: async (): Promise<User> => {
    const response = await api.get('/auth/me/')
    return response.data
  },
}
