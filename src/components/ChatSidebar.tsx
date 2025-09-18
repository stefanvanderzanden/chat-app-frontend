interface ChatSidebarProps {
  rooms: { id: number; name: string }[]
  currentRoom: number
  onSelect: (id: number) => void
}

export default function ChatSidebar({
  rooms,
  currentRoom,
  onSelect,
}: ChatSidebarProps) {
  return (
    <div className="w-64 border-r bg-white">
      <h2 className="p-4 font-bold text-lg border-b">Rooms</h2>
      <ul>
        {rooms.map(room => (
          <li
            key={room.id}
            className={`p-3 cursor-pointer hover:bg-gray-100 ${
              currentRoom === room.id ? 'bg-gray-200 font-semibold' : ''
            }`}
            onClick={() => onSelect(room.id)}
          >
            {room.name}
          </li>
        ))}
      </ul>
    </div>
  )
}
