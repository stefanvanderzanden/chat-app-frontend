export default function MessageBubble({
  message,
  me,
}: {
  message: { user: string; text: string; time?: string }
  me?: string
}) {
  const isMe = me && message.user === me
  return (
    <div className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
      <div
        className={`max-w-xs p-2 rounded-lg ${isMe ? 'bg-green-200' : 'bg-white border'}`}
      >
        {!isMe && (
          <div className="text-xs font-medium text-gray-500">
            {message.user}
          </div>
        )}
        <div className="text-gray-900">{message.text}</div>
        {message.time && (
          <div className="text-[10px] text-gray-400 text-right">
            {message.time}
          </div>
        )}
      </div>
    </div>
  )
}
