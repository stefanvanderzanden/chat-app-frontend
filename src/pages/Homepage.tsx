import { Button } from '@/components/ui/button'
import { useNavigate } from 'react-router-dom'

export const Homepage = () => {
  const navigate = useNavigate()
  return (
    <div>
      <h1>Homepage</h1>
      <Button
        variant="outline"
        onClick={() => {
          navigate('/chat')
        }}
      >
        Chatpage
      </Button>
      <Button
        variant="outline"
        onClick={() => {
          navigate('/test')
        }}
      >
        Chatpage
      </Button>
    </div>
  )
}
