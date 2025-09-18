import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { authService } from '@/services/authService'
import { setAccessToken, clearAccessToken } from '@/utils/api'
import type { LoginRequest } from '@/types/auth'

export const authKeys = {
  all: ['auth'] as const,
  me: () => [...authKeys.all, 'me'] as const,
}

export const useLoginMutation = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (credentials: LoginRequest) => authService.login(credentials),
    onSuccess: data => {
      setAccessToken(data.access)
      // Set user data in cache
      queryClient.setQueryData(authKeys.me(), data.user)
    },
    onError: error => {
      console.log(error)
      clearAccessToken()
      queryClient.removeQueries({ queryKey: authKeys.me() })
    },
  })
}

export const useLogoutMutation = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: () => authService.logout(),
    onSuccess: () => {
      clearAccessToken()
      queryClient.clear() // Clear all queries on logout
    },
    onError: () => {
      // Even if logout fails on backend, clear local state
      clearAccessToken()
      queryClient.clear()
    },
  })
}

export const useMeQuery = (enabled: boolean = true) => {
  return useQuery({
    queryKey: authKeys.me(),
    queryFn: () => authService.getMe(),
    enabled,
    retry: false, // Don't retry on 401s
    staleTime: 5 * 60 * 1000, // 5 minutes
  })
}
