import React, { type ReactNode } from 'react'
import { WebSocketContext } from '../contexts/WebSocketContext'
import { useWebSocket } from '../hooks/useWebSocket'
import { useChatUpdates } from '../hooks/queries/useChatQueries'
import { useAuth } from '@/hooks/useAuth.ts'

interface WebSocketProviderProps {
  children: ReactNode
}

export const WebSocketProvider: React.FC<WebSocketProviderProps> = ({
  children,
}) => {
  const { isAuthenticated } = useAuth()
  const { handleWebSocketMessage } = useChatUpdates()

  const { sendMessage, disconnect, isConnected } = useWebSocket({
    onMessage: handleWebSocketMessage,
    onConnect: () => console.log('Connected to chat WebSocket'),
    onDisconnect: () => console.log('Disconnected from chat WebSocket'),
  })

  const value = {
    isConnected,
    sendMessage,
    disconnect,
  }

  // Only provide WebSocket context if authenticated
  if (!isAuthenticated) {
    return <>{children}</>
  }

  return (
    <WebSocketContext.Provider value={value}>
      {children}
    </WebSocketContext.Provider>
  )
}
