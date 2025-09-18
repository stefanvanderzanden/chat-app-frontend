import React from 'react'
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useQueryClient } from '@tanstack/react-query'
import { useAuth } from '@/hooks/useAuth'
import { authKeys, useMeQuery } from '@/hooks/queries/useAuthQueries.ts'
import { LoadingSpinner } from '@/components/LoadingSpinner.tsx'

export const ProtectedRoute: React.FC = () => {
  const { isAuthenticated } = useAuth()
  const location = useLocation()
  const queryClient = useQueryClient()

  // Check if we have cached user data
  const cachedUser = queryClient.getQueryData(authKeys.me())

  // Only fetch if we don't have cached data
  const { isLoading, isError } = useMeQuery(!cachedUser)

  // If there's an error (like 401) and no cached user, we're not authenticated
  if (isError && !cachedUser) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  // Show loading while fetching auth status
  if (isLoading && !cachedUser) {
    return (
      <div>
        <div className="flex items-center justify-center h-screen">
          <LoadingSpinner />
        </div>
      </div>
    )
  }

  // If we have cached data or successful fetch, check authentication
  if (!isAuthenticated && !isLoading) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  return <Outlet />
}
