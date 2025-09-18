import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/hooks/useAuth.ts'
import { useMeQuery } from '@/hooks/queries/useAuthQueries.ts'

export const TestPage = () => {
  const navigate = useNavigate()
  const { logout } = useAuth()

  const { data: user } = useMeQuery()

  return (
    <div>
      <h1>Hallo {user?.email}</h1>
      <Button
        variant="outline"
        onClick={() => {
          navigate('/')
        }}
      >
        Homepage
      </Button>
      <Button variant="secondary" onClick={() => logout()}>
        Uitloggen
      </Button>
    </div>
  )
}
