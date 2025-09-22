import { type FC } from 'react'
import { Route, Routes } from 'react-router-dom'
import { Login } from '@/pages/Login'
import { ProtectedRoute } from '@/components/routes/ProtectedRoute'
import { Homepage } from '@/pages/Homepage'
import { TestPage } from '@/pages/TestPage'
import { QueryProvider } from '@/providers/QueryProvider'
import { AuthProvider } from '@/providers/AuthProvider'
import ChatInterface from '@/pages/ChatInterface'
import { WebSocketProvider } from '@/providers/WebSocketProvider'

export const App: FC = () => (
  <QueryProvider>
    <AuthProvider>
      <WebSocketProvider>
        <Routes>
          {/* Public */}
          <Route path="/login" element={<Login />} />

          {/* Protected */}
          <Route element={<ProtectedRoute />}>
            <Route path="/" element={<Homepage />} />
            <Route path="/chat" element={<ChatInterface />} />
            <Route path="/test" element={<TestPage />} />
          </Route>
        </Routes>
      </WebSocketProvider>
    </AuthProvider>
  </QueryProvider>
)
