import { useCallback } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { chatService } from '@/services/chatService'
import type {
  Room,
  Message,
  WebSocketMessage,
  PaginatedMessageResponse,
} from '@/types/chat'
import { useAuth } from '@/hooks/useAuth'

export const chatKeys = {
  all: ['chat'] as const,
  rooms: () => [...chatKeys.all, 'rooms'] as const,
  messages: (roomId: string) => [...chatKeys.all, 'messages', roomId] as const,
}

export const useRoomsQuery = () => {
  const { isAuthenticated } = useAuth()

  return useQuery({
    queryKey: chatKeys.rooms(),
    queryFn: () => chatService.getRooms(),
    enabled: isAuthenticated,
    staleTime: 30 * 1000,
  })
}

export const useRoomMessagesQuery = (roomId: string | null) => {
  const { isAuthenticated } = useAuth()

  return useQuery({
    queryKey: chatKeys.messages(roomId || ''),
    queryFn: () => chatService.getRoomMessages(roomId!),
    enabled: isAuthenticated && !!roomId,
    staleTime: 10 * 1000,
  })
}

export const useMarkAsReadMutation = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (roomId: string) => chatService.markAsRead(roomId),
    onSuccess: (_, roomId) => {
      queryClient.setQueryData<Room[]>(chatKeys.rooms(), oldRooms => {
        if (!oldRooms) return oldRooms
        return oldRooms.map(room =>
          room.id === roomId ? { ...room, unread_count: 0 } : room
        )
      })
    },
  })
}

export const useChatUpdates = () => {
  const queryClient = useQueryClient()
  const { user } = useAuth()

  const handleWebSocketMessage = useCallback(
    (message: WebSocketMessage) => {
      if (message.type === 'chat_message') {
        // Add new message to the specific room's messages
        queryClient.setQueryData<PaginatedMessageResponse>(
          chatKeys.messages(message.room_id),
          oldMessages => {
            if (!oldMessages) return oldMessages

            const newMessage: Message = {
              id: message.message_id!,
              room_id: message.room_id,
              user_id:
                user?.id === message.user_id ? (user?.id ?? 'other') : 'other',
              user_name: message.user!,
              text: message.message!,
              timestamp: message.timestamp!,
              is_own: user?.id === message.user_id,
            }

            // Check if message already exists (avoid duplicates)
            if (oldMessages.results.some(msg => msg.id === newMessage.id)) {
              return oldMessages
            }

            const newResults = [...oldMessages.results, newMessage]
            console.log('newResults', newResults)
            return {
              ...oldMessages,
              results: newResults,
            }
          }
        )

        // Update the room's last message and unread count
        queryClient.setQueryData<Room[]>(chatKeys.rooms(), oldRooms => {
          if (!oldRooms) return oldRooms

          return oldRooms.map(room => {
            if (room.id === message.room_id) {
              const lastMessage: Message = {
                id: message.message_id!,
                room_id: message.room_id,
                user_id:
                  user?.id === message.user_id
                    ? (user?.id ?? 'other')
                    : 'other',
                user_name: message.user!,
                text: message.message!,
                timestamp: message.timestamp!,
                is_own: user?.name === message.user,
              }

              return {
                ...room,
                last_message: lastMessage,
                unread_count: lastMessage.is_own
                  ? room.unread_count
                  : room.unread_count + 1,
              }
            }
            return room
          })
        })
      } else if (message.type === 'unread_update') {
        // Update unread count for specific room
        queryClient.setQueryData<Room[]>(chatKeys.rooms(), oldRooms => {
          if (!oldRooms) return oldRooms
          return oldRooms.map(room =>
            room.id === message.room_id
              ? { ...room, unread_count: message.unread! }
              : room
          )
        })
      }
    },
    [queryClient, user]
  )

  return { handleWebSocketMessage }
}

// export const chatKeys = {
//   all: ['chat'] as const,
//   rooms: () => [...chatKeys.all, 'rooms'] as const,
//   room: (id: string) => [...chatKeys.all, 'room', id] as const,
//   messages: (roomId: string) => [...chatKeys.all, 'messages', roomId] as const,
// }
//
// export const useRoomsQuery = () => {
//   const { isAuthenticated } = useAuth()
//
//   return useQuery({
//     queryKey: chatKeys.rooms(),
//     queryFn: () => chatService.getRooms(),
//     enabled: isAuthenticated,
//     staleTime: 30 * 1000, // 30 seconds
//   })
// }
//
// export const useRoomMessagesQuery = (roomId: string | null) => {
//   const { isAuthenticated } = useAuth()
//
//   return useQuery({
//     queryKey: chatKeys.messages(roomId || ''),
//     queryFn: () => chatService.getRoomMessages(roomId!),
//     enabled: isAuthenticated && !!roomId,
//     staleTime: 10 * 1000, // 10 seconds
//   })
// }
//
// export const useMarkAsReadMutation = () => {
//   const queryClient = useQueryClient()
//
//   return useMutation({
//     mutationFn: (roomId: string) => chatService.markAsRead(roomId),
//     onSuccess: (_, roomId) => {
//       // Update room's unread count in cache
//       queryClient.setQueryData<Room[]>(chatKeys.rooms(), oldRooms => {
//         if (!oldRooms) return oldRooms
//         return oldRooms.map(room =>
//           room.id === roomId ? { ...room, unread_count: 0 } : room
//         )
//       })
//     },
//   })
// }
//
// // Hook to handle WebSocket message updates
// export const useChatUpdates = () => {
//   const queryClient = useQueryClient()
//   const { user } = useAuth()
//
//   const handleWebSocketMessage = useCallback(
//     (message: WebSocketMessage) => {
//       console.log('message: ', message.type)
//       if (message.type === 'chat_message') {
//         // Add new message to the specific room's messages
//         queryClient.setQueryData<PaginatedMessageResponse>(
//           chatKeys.messages(message.room_id),
//           oldMessages => {
//             if (!oldMessages) return oldMessages
//
//             const newMessage: Message = {
//               id: message.message_id!,
//               room_id: message.room_id,
//               user_id:
//                 user?.id === message.user_id ? (user?.id ?? 'other') : 'other',
//               user_name: message.user!,
//               text: message.message!,
//               timestamp: message.timestamp!,
//               is_own: user?.id === message.user_id,
//             }
//
//             // Check if message already exists (avoid duplicates)
//             if (oldMessages.results.some(msg => msg.id === newMessage.id)) {
//               return oldMessages
//             }
//
//             const newResults = [...oldMessages.results, newMessage]
//             console.log('newResults', newResults)
//             return {
//               ...oldMessages,
//               results: newResults,
//             }
//           }
//         )
//
//         // Update the room's last message and potentially unread count
//         queryClient.setQueryData<Room[]>(chatKeys.rooms(), oldRooms => {
//           console.log('rooms', oldRooms)
//           if (!oldRooms) return oldRooms
//
//           return oldRooms.map(room => {
//             if (room.id === message.room_id) {
//               const lastMessage: Message = {
//                 id: message.message_id!,
//                 room_id: message.room_id,
//                 user_id:
//                   user?.id === message.user_id
//                     ? (user?.id ?? 'other')
//                     : 'other',
//                 user_name: message.user!,
//                 text: message.message!,
//                 timestamp: message.timestamp!,
//                 is_own: user?.id === message.user_id,
//               }
//
//               return {
//                 ...room,
//                 last_message: lastMessage,
//                 //   unread_count: lastMessage.is_own
//                 //     ? room.unread_count
//                 //     : room.unread_count + 1,
//               }
//             }
//             return room
//           })
//         })
//       } else if (message.type === 'unread_update') {
//         console.log('unread_update')
//         // Update unread count for specific room
//         queryClient.setQueryData<Room[]>(chatKeys.rooms(), oldRooms => {
//           if (!oldRooms) return oldRooms
//           return oldRooms.map(room =>
//             room.id === message.room_id
//               ? { ...room, unread_count: message.unread! }
//               : room
//           )
//         })
//       }
//     },
//     [queryClient, user]
//   )
//
//   return { handleWebSocketMessage }
// }

// import { useQuery } from '@tanstack/react-query'
// import { chatService } from '@/services/chatService.ts'
//
// export const useGetMessageForRoomQuery = (
//   roomId: number,
//   enabled: boolean = true
// ) => {
//   return useQuery({
//     queryKey: [`roomId`, roomId],
//     queryFn: () => chatService.getMessagesForRoom(roomId),
//     enabled,
//     retry: false, // Don't retry on 401s
//     staleTime: 5 * 60 * 1000, // 5 minutes
//   })
// }
