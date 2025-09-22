import { createContext, useContext } from 'react'
import type { WebSocketSendMessage } from '@/types/chat'

type WebSocketContextType = {
  isConnected: boolean
  sendMessage: (message: WebSocketSendMessage) => void
  disconnect: () => void
}

export const WebSocketContext = createContext<WebSocketContextType | undefined>(
  undefined
)

export const useWebSocketContext = () => {
  const context = useContext(WebSocketContext)
  if (!context) {
    throw new Error('useWebSocketContext must be used within WebSocketProvider')
  }
  return context
}
