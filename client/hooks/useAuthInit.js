'use client';

import { useEffect } from 'react'
import useUserStore from '../store/userStore'
import { useGetProfile } from './useAuth'

export const useAuthInit = () => {
    const { initializeAuth, clearUser, user, isAuthenticated } = useUserStore()
    const { data: profileData, isSuccess, refetch } = useGetProfile()

    useEffect(() => {
        // Initialize auth state on app startup
        const hasValidToken = initializeAuth()

        // If we have a token but no user data, fetch the profile
        if (hasValidToken && !user) {
            refetch()
        }

        // Listen for storage changes (e.g., logout in another tab)
        const handleStorageChange = (e) => {
            if (e.key === 'accessToken' && !e.newValue) {
                clearUser()
            }
        }

        window.addEventListener('storage', handleStorageChange)

        return () => {
            window.removeEventListener('storage', handleStorageChange)
        }
    }, [initializeAuth, clearUser, user, refetch])

    // Update user store when profile is fetched
    useEffect(() => {
        if (isSuccess && profileData?.data && isAuthenticated) {
            const userData = profileData.data
            useUserStore.getState().setUser(userData)
        }
    }, [isSuccess, profileData, isAuthenticated])
}

