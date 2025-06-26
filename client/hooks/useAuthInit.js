import { useEffect } from 'react'
import useUserStore from '../store/userStore'

export const useAuthInit = () => {
    const { initializeAuth, clearUser } = useUserStore()

    useEffect(() => {
        // Initialize auth state on app startup
        const hasValidToken = initializeAuth()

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
    }, [initializeAuth, clearUser])
}
