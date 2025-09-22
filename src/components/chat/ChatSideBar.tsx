import { Button } from '@/components/ui/button.tsx'
import { Loader2, Plus, Search, Settings, Users } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { ScrollArea } from '@/components/ui/scroll-area'
import { useState } from 'react'
import { useRoomsQuery } from '@/hooks/queries/useChatQueries'
import type { Room } from '@/types/chat'
import { ChatAvatar } from '@/components/chat/ChatAvatar.tsx'
import { Badge } from '@/components/ui/badge.tsx'
import { formatLastSeen } from '@/utils/chat.ts'

export const ChatSideBar = ({
  selectedRoom,
  handleRoomSelect,
}: {
  selectedRoom: Room | null
  handleRoomSelect: (room: Room) => void
}) => {
  const [searchTerm, setSearchTerm] = useState('')

  const { data: roomData, isLoading: roomsLoading } = useRoomsQuery()

  const filteredRooms =
    roomData?.filter(room =>
      room.display_name.toLowerCase().includes(searchTerm.toLowerCase())
    ) || []

  return (
    <div className="w-80 border-r border-r-gray-300 flex flex-col">
      {/* Sidebar Header */}
      <div className="p-4 border-b border-b-gray-300">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-xl font-semibold">Messages</h1>
          <div className="flex items-center space-x-1">
            <Button variant="ghost" size="icon">
              <Plus className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="icon">
              <Settings className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search conversations..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
      </div>

      {/* Conversations List */}
      <ScrollArea className="flex-1">
        {roomsLoading ? (
          <div className="flex justify-center p-4">
            <Loader2 className="h-6 w-6 animate-spin" />
          </div>
        ) : (
          <div className="space-y-1 p-2">
            {filteredRooms.map(room => (
              <div
                key={room.id}
                onClick={() => handleRoomSelect(room)}
                className={`cursor-pointer border-0 shadow-none hover:bg-gray-100 transition-colors ${
                  selectedRoom?.id === room.id ? 'bg-gray-100' : ''
                }`}
              >
                <div className="p-3">
                  <div className="flex items-center space-x-3">
                    <ChatAvatar room={room} size="lg" />

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between">
                        <h3 className="text-sm font-semibold truncate">
                          {room.display_name}
                        </h3>
                        {room.last_message && (
                          <span className="text-xs text-muted-foreground">
                            {formatLastSeen(room.last_message.timestamp)}
                          </span>
                        )}
                      </div>

                      <div className="flex items-center justify-between mt-1">
                        <p className="text-sm text-muted-foreground truncate">
                          {room.last_message?.is_own && 'You: '}
                          {room.last_message?.text || 'No messages yet'}
                        </p>
                        {room.unread_count > 0 && (
                          <Badge
                            variant="secondary"
                            className="bg-blue-500 text-white dark:bg-blue-600"
                          >
                            {room.unread_count > 99 ? '99+' : room.unread_count}
                          </Badge>
                        )}
                      </div>

                      {room.room_type === 'group' && (
                        <div className="flex items-center mt-1">
                          <Users className="mr-1 h-3 w-3 text-muted-foreground" />
                          <span className="text-xs text-muted-foreground">
                            {room.participants.length} members
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </ScrollArea>
    </div>
  )
}
