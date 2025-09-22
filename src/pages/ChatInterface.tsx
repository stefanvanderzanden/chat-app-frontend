import { useState } from 'react'
import type { Room } from '@/types/chat'

import { ChatSideBar } from '@/components/chat/ChatSideBar'
import { ChatMainArea } from '@/components/chat/ChatMainArea'
import { useMarkAsReadMutation } from '@/hooks/queries/useChatQueries'
import { useWebSocketContext } from '@/contexts/WebSocketContext'

const ChatInterface = () => {
  const [selectedRoom, setSelectedRoom] = useState<Room | null>(null)

  // WebSocket integration
  const { sendMessage: sendWsMessage, isConnected } = useWebSocketContext()

  const markAsReadMutation = useMarkAsReadMutation()

  const handleRoomSelect = (room: Room) => {
    setSelectedRoom(room)
    // Mark room as read when opening
    if (room.unread_count > 0 && !markAsReadMutation.isPending) {
      markAsReadMutation.mutate(room.id)
      // Also send WebSocket message to mark as read
      sendWsMessage({
        action: 'mark_as_read',
        room_id: room.id,
      })
    }
  }

  console.log('isConnected: ', isConnected)

  return (
    <div className="flex h-screen bg-background overflow-hidden">
      {/* Sidebar */}
      <ChatSideBar
        selectedRoom={selectedRoom}
        handleRoomSelect={room => handleRoomSelect(room)}
      />
      {/* Main Chat Area */}
      {selectedRoom && (
        <ChatMainArea
          selectedRoom={selectedRoom}
          sendMessage={message => sendWsMessage(message)}
          isConnected={isConnected}
        />
      )}
    </div>
  )
}

export default ChatInterface
