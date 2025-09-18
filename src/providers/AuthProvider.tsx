import React, { type ReactNode } from 'react'
import { AuthContext } from '@/context/AuthContext.ts'
import {
  useLoginMutation,
  useLogoutMutation,
  useMeQuery,
} from '@/hooks/queries/useAuthQueries.ts'

interface AuthProviderProps {
  children: ReactNode
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const { data: user, isLoading } = useMeQuery(false) // Don't auto-fetch
  const loginMutation = useLoginMutation()
  const logoutMutation = useLogoutMutation()

  const login = async (email: string, password: string) => {
    await loginMutation.mutateAsync({ email, password })
  }

  const logout = async () => {
    await logoutMutation.mutateAsync()
  }

  const value = {
    user: user || null,
    isLoading: isLoading || loginMutation.isPending || logoutMutation.isPending,
    isAuthenticated: !!user,
    login,
    logout,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

// import { useState, type ReactNode } from 'react'
// import type { User } from '@/types/auth.ts'
// import api, { clearAccessToken, setAccessToken } from '@/utils/api.ts'
// import { AuthContext } from '@/context/auth/Context'
//
// export const AuthProvider = ({ children }: { children: ReactNode }) => {
//   const [user, setUser] = useState<User | null>(null)
//   const [isLoading, setIsLoading] = useState(true)
//
//   const login = async (email: string, password: string) => {
//     try {
//       const response = await api.post('/auth/login/', { email, password })
//       const { access, user: userData } = response.data
//
//       setAccessToken(access)
//       setUser(userData)
//     } catch (error) {
//       console.log(error)
//     }
//   }
//
//   const logout = async () => {
//     try {
//       await api.post('/auth/logout/')
//     } catch (error) {
//       // Continue with logout even if backend call fails
//       console.log(error)
//     } finally {
//       clearAccessToken()
//       setUser(null)
//     }
//   }
//
//   const checkAuth = async (): Promise<boolean> => {
//     setIsLoading(true)
//     try {
//       const response = await api.get('/auth/me/')
//       setUser(response.data)
//       return true
//     } catch (error) {
//       console.log(error)
//       setUser(null)
//       clearAccessToken()
//       return false
//     } finally {
//       setIsLoading(false)
//     }
//   }
//
//   const value = {
//     user,
//     isLoading,
//     isAuthenticated: !!user,
//     login,
//     logout,
//     checkAuth,
//   }
//
//   return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
// }
