import type { User } from '@/types/auth.ts'

export type Message = {
  id: string
  room_id: string
  user_id: string
  user_name: string
  text: string
  timestamp: string
  is_own: boolean
}

export type PaginatedMessageResponse = {
  count: number
  next: string
  previous: null
  results: Message[]
}

export type Room = {
  id: string
  name?: string
  display_name: string
  room_type: 'direct' | 'group'
  participants: User[]
  last_message?: Message
  unread_count: number
  avatar?: string
  created_at: string
  updated_at: string
  isOnline?: boolean
}

export type PaginatedRoomResponse = {
  count: number
  next: string
  previous: null
  results: Room[]
}

export type SendMessageRequest = {
  room_id: string
  message: string
}

export type WebSocketMessage = {
  type: 'chat_message' | 'unread_update'
  room_id: string
  message_id?: string
  message?: string
  user?: string
  user_id?: number
  timestamp?: string
  unread?: number
}

export type WebSocketSendMessage = {
  action: 'send_message' | 'mark_as_read'
  room_id: string
  message?: string
  user_id?: string
}
