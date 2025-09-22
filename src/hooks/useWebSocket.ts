import { useEffect, useRef, useCallback, useState } from 'react'
import type { WebSocketMessage, WebSocketSendMessage } from '@/types/chat'
import { getAccessToken } from '../utils/api'
import { useAuth } from '@/hooks/useAuth'

interface UseWebSocketProps {
  onMessage: (message: WebSocketMessage) => void
  onConnect?: () => void
  onDisconnect?: () => void
}

export const useWebSocket = ({
  onMessage,
  onConnect,
  onDisconnect,
}: UseWebSocketProps) => {
  const wsRef = useRef<WebSocket | null>(null)
  const reconnectTimeoutRef = useRef<number | undefined>(undefined)
  const reconnectAttempts = useRef(0)
  const maxReconnectAttempts = 5
  const isConnecting = useRef(false)

  // ✅ Use state to track connection status for reactivity
  const [isConnected, setIsConnected] = useState(false)

  const { isAuthenticated, isLoading } = useAuth()

  // Store callbacks in refs to prevent unnecessary reconnections
  const onMessageRef = useRef(onMessage)
  const onConnectRef = useRef(onConnect)
  const onDisconnectRef = useRef(onDisconnect)

  useEffect(() => {
    onMessageRef.current = onMessage
    onConnectRef.current = onConnect
    onDisconnectRef.current = onDisconnect
  }, [onMessage, onConnect, onDisconnect])

  const connect = useCallback(() => {
    if (isConnecting.current || !isAuthenticated || isLoading) {
      return
    }

    const token = getAccessToken()
    if (!token) {
      console.error('No access token available for WebSocket connection')
      return
    }

    if (wsRef.current && wsRef.current.readyState !== WebSocket.CLOSED) {
      wsRef.current.close(1000, 'Reconnecting')
    }

    isConnecting.current = true
    setIsConnected(false) // ✅ Update state
    const wsUrl = `${import.meta.env.VITE_WS_URL || 'ws://localhost:8000'}/ws/chat/?token=${token}`

    try {
      wsRef.current = new WebSocket(wsUrl)

      wsRef.current.onopen = () => {
        console.log('WebSocket connected')
        reconnectAttempts.current = 0
        isConnecting.current = false
        setIsConnected(true) // ✅ Update state
        onConnectRef.current?.()
      }

      wsRef.current.onmessage = event => {
        try {
          const message: WebSocketMessage = JSON.parse(event.data)
          onMessageRef.current(message)
        } catch (error) {
          console.error('Error parsing WebSocket message:', error)
        }
      }

      wsRef.current.onclose = event => {
        console.log('WebSocket disconnected:', event.code, event.reason)
        isConnecting.current = false
        setIsConnected(false) // ✅ Update state
        onDisconnectRef.current?.()

        if (
          event.code !== 1000 &&
          event.code !== 1001 &&
          isAuthenticated &&
          reconnectAttempts.current < maxReconnectAttempts
        ) {
          const delay = Math.min(
            1000 * Math.pow(2, reconnectAttempts.current),
            30000
          )

          reconnectTimeoutRef.current = window.setTimeout(() => {
            reconnectAttempts.current++
            connect()
          }, delay)
        }
      }

      wsRef.current.onerror = error => {
        console.error('WebSocket error:', error)
        isConnecting.current = false
        setIsConnected(false) // ✅ Update state
      }
    } catch (error) {
      console.error('Error creating WebSocket connection:', error)
      isConnecting.current = false
      setIsConnected(false) // ✅ Update state
    }
  }, [isAuthenticated, isLoading])

  const sendMessage = useCallback((message: WebSocketSendMessage) => {
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify(message))
    } else {
      console.warn('WebSocket is not connected')
    }
  }, [])

  const disconnect = useCallback(() => {
    if (reconnectTimeoutRef.current !== undefined) {
      window.clearTimeout(reconnectTimeoutRef.current)
      reconnectTimeoutRef.current = undefined
    }
    if (wsRef.current) {
      wsRef.current.close(1000, 'Component unmounting')
      wsRef.current = null
    }
    isConnecting.current = false
    reconnectAttempts.current = 0
    setIsConnected(false) // ✅ Update state
  }, [])

  useEffect(() => {
    if (isAuthenticated && !isLoading) {
      connect()
    } else {
      disconnect()
    }

    return disconnect
  }, [isAuthenticated, isLoading, connect, disconnect])

  return {
    sendMessage,
    disconnect,
    isConnected, // ✅ Now returns reactive state
  }
}

// export const useWebSocket = ({
//   onMessage,
//   onConnect,
//   onDisconnect,
// }: UseWebSocketProps) => {
//   const wsRef = useRef<WebSocket | null>(null)
//   const reconnectTimeoutRef = useRef<number | undefined>(undefined)
//   const reconnectAttempts = useRef(0)
//   const maxReconnectAttempts = 5
//   const isConnecting = useRef(false)
//
//   const { isAuthenticated, isLoading } = useAuth()
//
//   // Store callbacks in refs to prevent unnecessary reconnections
//   const onMessageRef = useRef(onMessage)
//   const onConnectRef = useRef(onConnect)
//   const onDisconnectRef = useRef(onDisconnect)
//
//   useEffect(() => {
//     onMessageRef.current = onMessage
//     onConnectRef.current = onConnect
//     onDisconnectRef.current = onDisconnect
//   }, [onMessage, onConnect, onDisconnect])
//
//   const connect = useCallback(() => {
//     if (isConnecting.current || !isAuthenticated || isLoading) {
//       return
//     }
//
//     const token = getAccessToken()
//     if (!token) {
//       console.error('No access token available for WebSocket connection')
//       return
//     }
//
//     if (wsRef.current && wsRef.current.readyState !== WebSocket.CLOSED) {
//       wsRef.current.close(1000, 'Reconnecting')
//     }
//
//     isConnecting.current = true
//     const wsUrl = `${import.meta.env.VITE_WS_URL || 'ws://localhost:8000'}/ws/chat/?token=${token}`
//
//     try {
//       wsRef.current = new WebSocket(wsUrl)
//
//       wsRef.current.onopen = () => {
//         console.log('WebSocket connected')
//         reconnectAttempts.current = 0
//         isConnecting.current = false
//         onConnectRef.current?.()
//       }
//
//       wsRef.current.onmessage = event => {
//         try {
//           const message: WebSocketMessage = JSON.parse(event.data)
//           onMessageRef.current(message)
//         } catch (error) {
//           console.error('Error parsing WebSocket message:', error)
//         }
//       }
//
//       wsRef.current.onclose = event => {
//         console.log('WebSocket disconnected:', event.code, event.reason)
//         isConnecting.current = false
//         onDisconnectRef.current?.()
//
//         if (
//           event.code !== 1000 &&
//           event.code !== 1001 &&
//           isAuthenticated &&
//           reconnectAttempts.current < maxReconnectAttempts
//         ) {
//           const delay = Math.min(
//             1000 * Math.pow(2, reconnectAttempts.current),
//             30000
//           )
//
//           reconnectTimeoutRef.current = window.setTimeout(() => {
//             reconnectAttempts.current++
//             connect()
//           }, delay)
//         }
//       }
//
//       wsRef.current.onerror = error => {
//         console.error('WebSocket error:', error)
//         isConnecting.current = false
//       }
//     } catch (error) {
//       console.error('Error creating WebSocket connection:', error)
//       isConnecting.current = false
//     }
//   }, [isAuthenticated, isLoading])
//
//   const sendMessage = useCallback((message: WebSocketSendMessage) => {
//     if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
//       wsRef.current.send(JSON.stringify(message))
//     } else {
//       console.warn('WebSocket is not connected')
//     }
//   }, [])
//
//   const disconnect = useCallback(() => {
//     if (reconnectTimeoutRef.current !== undefined) {
//       window.clearTimeout(reconnectTimeoutRef.current)
//       reconnectTimeoutRef.current = undefined
//     }
//     if (wsRef.current) {
//       wsRef.current.close(1000, 'Component unmounting')
//       wsRef.current = null
//     }
//     isConnecting.current = false
//     reconnectAttempts.current = 0
//   }, [])
//
//   useEffect(() => {
//     if (isAuthenticated && !isLoading) {
//       connect()
//     } else {
//       disconnect()
//     }
//
//     return disconnect
//   }, [isAuthenticated, isLoading, connect, disconnect])
//
//   console.log('state: ', wsRef.current?.readyState)
//   console.log('OPEN: ', WebSocket.OPEN)
//   return {
//     sendMessage,
//     disconnect,
//     isConnected: wsRef.current?.readyState === WebSocket.OPEN,
//   }
// }

// import { useEffect, useRef, useCallback } from 'react'
// import { getAccessToken } from '../utils/api'
// import { useAuth } from '@/hooks/useAuth'
// import type { WebSocketMessage, WebSocketSendMessage } from '@/types/chat'
//
// interface UseWebSocketProps {
//   onMessage: (message: WebSocketMessage) => void
//   onConnect?: () => void
//   onDisconnect?: () => void
// }
//
// export const useWebSocket = ({
//   onMessage,
//   onConnect,
//   onDisconnect,
// }: UseWebSocketProps) => {
//   const wsRef = useRef<WebSocket | null>(null)
//   const reconnectTimeoutRef = useRef<number | undefined>(undefined) // ✅ Fixed
//   const reconnectAttempts = useRef(0)
//   const maxReconnectAttempts = 5
//   const isConnecting = useRef(false)
//
//   const { isAuthenticated, isLoading } = useAuth()
//
//   // Store callbacks in refs to prevent unnecessary reconnections
//   const onMessageRef = useRef(onMessage)
//   const onConnectRef = useRef(onConnect)
//   const onDisconnectRef = useRef(onDisconnect)
//
//   useEffect(() => {
//     onMessageRef.current = onMessage
//     onConnectRef.current = onConnect
//     onDisconnectRef.current = onDisconnect
//   }, [onMessage, onConnect, onDisconnect])
//
//   const connect = useCallback(() => {
//     if (isConnecting.current || !isAuthenticated || isLoading) {
//       return
//     }
//
//     const token = getAccessToken()
//     if (!token) {
//       console.error('No access token available for WebSocket connection')
//       return
//     }
//
//     if (wsRef.current && wsRef.current.readyState !== WebSocket.CLOSED) {
//       wsRef.current.close(1000, 'Reconnecting')
//     }
//
//     isConnecting.current = true
//     const wsUrl = `${import.meta.env.VITE_WS_URL || 'ws://localhost:8000'}/ws/chat/?token=${token}`
//
//     try {
//       wsRef.current = new WebSocket(wsUrl)
//
//       wsRef.current.onopen = () => {
//         console.log('WebSocket connected')
//         reconnectAttempts.current = 0
//         isConnecting.current = false
//         onConnectRef.current?.()
//       }
//
//       wsRef.current.onmessage = event => {
//         try {
//           console.log('WebSocket received message', event.data)
//           const message: WebSocketMessage = JSON.parse(event.data)
//           onMessageRef.current(message)
//         } catch (error) {
//           console.error('Error parsing WebSocket message:', error)
//         }
//       }
//
//       wsRef.current.onclose = event => {
//         console.log('WebSocket disconnected:', event.code, event.reason)
//         isConnecting.current = false
//         onDisconnectRef.current?.()
//
//         if (
//           event.code !== 1000 &&
//           event.code !== 1001 &&
//           isAuthenticated &&
//           reconnectAttempts.current < maxReconnectAttempts
//         ) {
//           const delay = Math.min(
//             1000 * Math.pow(2, reconnectAttempts.current),
//             30000
//           )
//           console.log(
//             `Reconnecting in ${delay}ms... (attempt ${reconnectAttempts.current + 1})`
//           )
//
//           reconnectTimeoutRef.current = window.setTimeout(() => {
//             // ✅ Use window.setTimeout
//             reconnectAttempts.current++
//             connect()
//           }, delay)
//         }
//       }
//
//       wsRef.current.onerror = error => {
//         console.error('WebSocket error:', error)
//         isConnecting.current = false
//       }
//     } catch (error) {
//       console.error('Error creating WebSocket connection:', error)
//       isConnecting.current = false
//     }
//   }, [isAuthenticated, isLoading])
//
//   const sendMessage = useCallback((message: WebSocketSendMessage) => {
//     if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
//       wsRef.current.send(JSON.stringify(message))
//     } else {
//       console.warn('WebSocket is not connected')
//     }
//   }, [])
//
//   const disconnect = useCallback(() => {
//     if (reconnectTimeoutRef.current !== undefined) {
//       // ✅ Check for undefined
//       window.clearTimeout(reconnectTimeoutRef.current) // ✅ Use window.clearTimeout
//       reconnectTimeoutRef.current = undefined
//     }
//     if (wsRef.current) {
//       wsRef.current.close(1000, 'Component unmounting')
//       wsRef.current = null
//     }
//     isConnecting.current = false
//     reconnectAttempts.current = 0
//   }, [])
//
//   useEffect(() => {
//     if (isAuthenticated && !isLoading) {
//       connect()
//     } else {
//       disconnect()
//     }
//
//     return disconnect
//   }, [isAuthenticated, isLoading, connect, disconnect])
//
//   return {
//     sendMessage,
//     disconnect,
//     isConnected: wsRef.current?.readyState === WebSocket.OPEN,
//   }
// }

// import { useCallback, useEffect, useRef } from 'react'
// import type { WebSocketMessage, WebSocketSendMessage } from '@/types/chat'
// import { getAccessToken } from '@/utils/api'
//
// type UseWebSocketProps = {
//   onMessage: (message: WebSocketMessage) => void
//   onConnect?: () => void
//   onDisconnect?: () => void
// }
//
// export const useWebSocket = ({
//   onMessage,
//   onConnect,
//   onDisconnect,
// }: UseWebSocketProps) => {
//   const wsRef = useRef<WebSocket | null>(null)
//   const reconnectTimeoutRef = useRef<NodeJS.Timeout>(null)
//   const reconnectAttempts = useRef(0)
//   const maxReconnectAttempts = 5
//
//   const connect = useCallback(() => {
//     const token = getAccessToken()
//     if (!token) {
//       console.error('No access token available for WebSocket connection')
//       return
//     }
//
//     // ✅ Close existing connection before creating new one
//     if (wsRef.current) {
//       wsRef.current.close()
//     }
//
//     const wsUrl = `${import.meta.env.VITE_WS_URL || 'ws://localhost:8000'}/ws/chat/?token=${token}`
//
//     try {
//       wsRef.current = new WebSocket(wsUrl)
//
//       wsRef.current.onopen = () => {
//         console.log('WebSocket connected')
//         reconnectAttempts.current = 0
//         onConnect?.()
//       }
//
//       wsRef.current.onmessage = event => {
//         try {
//           console.log('WebSocket received message', event.data)
//           const message: WebSocketMessage = JSON.parse(event.data)
//           onMessage(message)
//         } catch (error) {
//           console.error('Error parsing WebSocket message:', error)
//         }
//       }
//
//       wsRef.current.onclose = event => {
//         console.log('WebSocket disconnected:', event.code, event.reason)
//         onDisconnect?.()
//
//         // Attempt to reconnect if not a normal closure
//         if (
//           event.code !== 1000 &&
//           reconnectAttempts.current < maxReconnectAttempts
//         ) {
//           const delay = Math.min(
//             1000 * Math.pow(2, reconnectAttempts.current),
//             30000
//           )
//           reconnectTimeoutRef.current = setTimeout(() => {
//             reconnectAttempts.current++
//             connect()
//           }, delay)
//         }
//       }
//
//       wsRef.current.onerror = error => {
//         console.error('WebSocket error:', error)
//       }
//     } catch (error) {
//       console.error('Error creating WebSocket connection:', error)
//     }
//   }, [])
//
//   const sendMessage = useCallback((message: WebSocketSendMessage) => {
//     if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
//       wsRef.current.send(JSON.stringify(message))
//     } else {
//       console.warn('WebSocket is not connected')
//     }
//   }, [])
//
//   const disconnect = useCallback(() => {
//     if (reconnectTimeoutRef.current) {
//       clearTimeout(reconnectTimeoutRef.current)
//     }
//     if (wsRef.current) {
//       wsRef.current.close(1000, 'Component unmounting')
//       wsRef.current = null
//     }
//   }, [])
//
//   useEffect(() => {
//     connect()
//     return disconnect
//   }, [])
//
//   return {
//     sendMessage,
//     disconnect,
//     isConnected: wsRef.current?.readyState === WebSocket.OPEN,
//   }
// }
