import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar.tsx'
import { Hash, Users } from 'lucide-react'
import { getInitials } from '@/utils/user.ts'
import type { Room } from '@/types/chat.ts'

export const ChatAvatar = ({
  room,
  size = 'default',
}: {
  room: Room
  size?: 'sm' | 'default' | 'lg'
}) => {
  if (room.room_type === 'group') {
    return (
      <Avatar
        className={`${
          size === 'sm' ? 'h-8 w-8' : size === 'lg' ? 'h-12 w-12' : 'h-10 w-10'
        } bg-gradient-to-br from-green-500 to-teal-600`}
      >
        <AvatarFallback className="bg-gradient-to-br from-green-500 to-teal-600 text-white">
          {room.name ? (
            <Hash
              className={`${
                size === 'sm'
                  ? 'h-4 w-4'
                  : size === 'lg'
                    ? 'h-6 w-6'
                    : 'h-5 w-5'
              }`}
            />
          ) : (
            <Users
              className={`${
                size === 'sm'
                  ? 'h-4 w-4'
                  : size === 'lg'
                    ? 'h-6 w-6'
                    : 'h-5 w-5'
              }`}
            />
          )}
        </AvatarFallback>
      </Avatar>
    )
  }

  return (
    <div className="relative">
      <Avatar
        className={
          size === 'sm' ? 'h-8 w-8' : size === 'lg' ? 'h-12 w-12' : 'h-10 w-10'
        }
      >
        <AvatarImage src={room.avatar} />
        <AvatarFallback className="bg-gradient-to-br from-blue-500 to-purple-600 text-white font-semibold">
          {getInitials(room.display_name)}
        </AvatarFallback>
      </Avatar>
      {room.isOnline && (
        <div className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-white bg-green-500" />
      )}
    </div>
  )
}
