import { ChatAvatar } from '@/components/chat/ChatAvatar'
import type { Room, WebSocketSendMessage } from '@/types/chat'
import { Button } from '@/components/ui/button'
import {
  Info,
  Loader2,
  MoreVertical,
  Paperclip,
  Phone,
  Send,
  Smile,
  Users,
  Video,
} from 'lucide-react'
import { useRoomMessagesQuery } from '@/hooks/queries/useChatQueries'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { getInitials } from '@/utils/user'
import { Input } from '@/components/ui/input'
import { useEffect, useRef, useState } from 'react'
import { formatTime } from '@/utils/chat'
import { useAuth } from '@/hooks/useAuth'
import { ScrollArea } from '@/components/ui/scroll-area'

export const ChatMainArea = ({
  selectedRoom,
  sendMessage,
  isConnected,
}: {
  selectedRoom: Room
  sendMessage: (message: WebSocketSendMessage) => void
  isConnected: boolean
}) => {
  const { user } = useAuth()
  const [message, setMessage] = useState('')

  const { data: messages, isLoading: messagesLoading } = useRoomMessagesQuery(
    selectedRoom?.id || null
  )

  const chatContainerRef = useRef<HTMLDivElement | null>(null)
  const scrollToBottom = () => {
    chatContainerRef.current?.scrollIntoView(false)
  }
  useEffect(() => {
    console.log('chatContainerRef', chatContainerRef.current)
    scrollToBottom()
  }, [])

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const handleSendMessage = () => {
    if (message.trim() && selectedRoom) {
      sendMessage({
        action: 'send_message',
        room_id: selectedRoom.id,
        message: message.trim(),
        user_id: user?.id,
      })
      setMessage('')
    }
  }

  return (
    <>
      {selectedRoom ? (
        <div className="flex-1 flex flex-col min-h-0">
          <div className="border-b p-4 border-b-gray-300 flex-shrink-0">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <ChatAvatar room={selectedRoom} />

                <div>
                  <h2 className="font-semibold">{selectedRoom.name}</h2>
                  {selectedRoom.room_type === 'direct' ? (
                    <p className="text-sm text-muted-foreground">
                      Online {/* You can implement real online status */}
                    </p>
                  ) : (
                    <p className="text-sm text-muted-foreground">
                      {selectedRoom.participants.length} members
                    </p>
                  )}
                </div>
              </div>

              <div className="flex items-center space-x-1">
                <Button variant="ghost" size="icon">
                  <Phone className="h-4 w-4" />
                </Button>
                <Button variant="ghost" size="icon">
                  <Video className="h-4 w-4" />
                </Button>
                <Button variant="ghost" size="icon">
                  <Info className="h-4 w-4" />
                </Button>
                <Button variant="ghost" size="icon">
                  <MoreVertical className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
          {/* Messages Area - Scrollable middle section */}
          <ScrollArea className="flex-1 min-h-0">
            <div ref={chatContainerRef} className="h-full p-4">
              {messagesLoading ? (
                <div className="flex justify-center p-4">
                  <Loader2 className="h-6 w-6 animate-spin" />
                </div>
              ) : (
                <div className="space-y-4">
                  {messages?.results?.map(msg => (
                    <div
                      key={msg.id}
                      className={`flex ${msg.is_own ? 'justify-end' : 'justify-start'}`}
                    >
                      <div
                        className={`flex items-end space-x-2 max-w-xs lg:max-w-md ${msg.is_own ? 'flex-row-reverse space-x-reverse' : ''}`}
                      >
                        {!msg.is_own && (
                          <Avatar className="h-8 w-8">
                            <AvatarFallback className="bg-gradient-to-br from-blue-500 to-purple-600 text-white text-xs font-semibold">
                              {getInitials(msg.user_name)}
                            </AvatarFallback>
                          </Avatar>
                        )}
                        <div
                          className={`shadow-lg border-gray-200 rounded-2xl border ${
                            msg.is_own
                              ? 'bg-primary text-primary-foreground border-primary'
                              : 'bg-card'
                          }`}
                        >
                          <div className="p-3">
                            <p className="text-sm">{msg.text}</p>
                            <p
                              className={`text-xs mt-1 ${msg.is_own ? 'text-primary-foreground/70' : 'text-muted-foreground'}`}
                            >
                              {formatTime(msg.timestamp)}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </ScrollArea>
          {/* Message Input - Fixed at bottom */}
          <div className="border-t border-t-gray-300 bg-card p-4 flex-shrink-0">
            <div className="flex items-center space-x-2">
              <Button variant="ghost" size="icon">
                <Paperclip className="h-4 w-4" />
              </Button>

              <div className="flex-1">
                <Input
                  value={message}
                  onChange={e => setMessage(e.target.value)}
                  placeholder="Type a message..."
                  className="rounded-full"
                  onKeyPress={e => {
                    if (e.key === 'Enter') {
                      handleSendMessage()
                    }
                  }}
                  disabled={!isConnected}
                />
              </div>

              <Button variant="ghost" size="icon">
                <Smile className="h-4 w-4" />
              </Button>

              <Button
                onClick={handleSendMessage}
                disabled={!message.trim() || !isConnected}
                size="icon"
              >
                <Send className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      ) : (
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <div className="mx-auto mb-4 h-20 w-20 rounded-full bg-muted flex items-center justify-center">
              <Users className="h-10 w-10 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-medium mb-2">
              No conversation selected
            </h3>
            <p className="text-muted-foreground">
              Choose a conversation from the sidebar to start messaging
            </p>
          </div>
        </div>
      )}
    </>
  )
}
