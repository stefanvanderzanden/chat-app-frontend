import { useState } from 'react'
import type { Message } from '../api/chat'

interface ChatWindowProps {
  messages: Message[]
  onSend: (text: string) => void
}

export default function ChatWindow({ messages, onSend }: ChatWindowProps) {
  const [text, setText] = useState('')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!text.trim()) return
    onSend(text)
    setText('')
  }

  return (
    <div className="flex flex-col flex-1">
      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-gray-50">
        {messages.map(m => (
          <div key={m.id} className="flex items-start space-x-3">
            <div className="w-10 h-10 rounded-full bg-gray-300 flex items-center justify-center">
              {m.user.username[0].toUpperCase()}
            </div>
            <div>
              <div className="flex items-baseline space-x-2">
                <span className="font-semibold">
                  {m.user.full_name || m.user.username}
                </span>
                <span className="text-xs text-gray-500">
                  {new Date(m.timestamp).toLocaleTimeString()}
                </span>
              </div>
              <p className="text-gray-800">{m.text}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Input */}
      <form onSubmit={handleSubmit} className="p-3 border-t bg-white flex">
        <input
          value={text}
          onChange={e => setText(e.target.value)}
          className="flex-1 border rounded px-3 py-2 mr-2"
          placeholder="Type a message..."
        />
        <button className="bg-blue-500 text-white px-4 py-2 rounded">
          Send
        </button>
      </form>
    </div>
  )
}
