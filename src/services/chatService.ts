import api from '@/utils/api'
import type { PaginatedMessageResponse, Room } from '@/types/chat'

export const chatService = {
  getRooms: async (): Promise<Room[]> => {
    const response = await api.get('/chat/rooms/')
    return response.data
  },

  getRoomMessages: async (
    roomId: string
  ): Promise<PaginatedMessageResponse> => {
    const response = await api.get(`/chat/rooms/${roomId}/messages/`)
    return response.data
  },

  markAsRead: async (roomId: string): Promise<void> => {
    await api.post(`/chat/rooms/${roomId}/mark-read/`)
  },
}
