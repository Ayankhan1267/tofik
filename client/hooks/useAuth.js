import React from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { authService } from '../services/authService'
import { tokenManager, handleApiError } from '../lib/api'
import { toast } from 'sonner'
import useUserStore from '../store/userStore'

// Query keys
export const authKeys = {
    profile: ['auth', 'profile']
}

// Get user profile query
export const useGetProfile = () => {
    const { setUser, clearUser, setLoading } = useUserStore()

    return useQuery({
        queryKey: authKeys.profile,
        queryFn: authService.getProfile,
        enabled: !!tokenManager.getToken(),
        retry: false,
        staleTime: 5 * 60 * 1000, // 5 minutes
        onSuccess: (data) => {
            if (data?.data) {
                setUser(data.data)
            }
        },
        onError: (error) => {
            // If getProfile fails, it likely means the token is invalid or the server is unreachable.
            // The ApiClient interceptor handles token removal. Here, we ensure the local state is cleared.
            clearUser()
            setLoading(false)
            // The global error handler (handleApiError) will show a toast message.
            console.error('Get profile failed:', error)
        }
    })
}

// Login mutation (send OTP)
export const useLogin = () => {
    return useMutation({
        mutationFn: authService.login,
        onSuccess: (data) => {
            toast.success('OTP sent successfully!')
        },
        onError: handleApiError
    })
}

// Verify OTP mutation
export const useVerifyOtp = () => {
    const queryClient = useQueryClient()
    const { handleLoginSuccess } = useUserStore()

    return useMutation({
        mutationFn: ({ phoneNumber, otp }) => authService.verifyOtp(phoneNumber, otp),
        onSuccess: (data) => {
            if (data.data?.accessToken) {
                handleLoginSuccess(data.data.accessToken)
                // Invalidate and refetch profile
                queryClient.invalidateQueries({ queryKey: authKeys.profile })
                toast.success('Login successful!')
            }
        },
        onError: handleApiError
    })
}

// Update profile mutation
export const useUpdateProfile = () => {
    const queryClient = useQueryClient()
    const { updateUser } = useUserStore()

    return useMutation({
        mutationFn: authService.updateProfile,
        onSuccess: (data, variables) => {
            updateUser(variables)
            queryClient.invalidateQueries({ queryKey: authKeys.profile })
            toast.success('Profile updated successfully!')
        },
        onError: handleApiError
    })
}

// Add address mutation
export const useAddAddress = () => {
    const queryClient = useQueryClient()
    const { updateUser } = useUserStore()

    return useMutation({
        mutationFn: authService.addAddress,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: authKeys.profile })
            toast.success('Address added successfully!')
        },
        onError: handleApiError
    })
}

// Update address mutation
export const useUpdateAddress = () => {
    const queryClient = useQueryClient()
    const { updateUser } = useUserStore()

    return useMutation({
        mutationFn: ({ addressId, addressData }) => authService.updateAddress(addressId, addressData),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: authKeys.profile })
            toast.success('Address updated successfully!')
        },
        onError: handleApiError
    })
}

// Delete address mutation
export const useDeleteAddress = () => {
    const queryClient = useQueryClient()
    const { updateUser } = useUserStore()

    return useMutation({
        mutationFn: authService.deleteAddress,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: authKeys.profile })
            toast.success('Address deleted successfully!')
        },
        onError: handleApiError
    })
}

// Logout mutation
export const useLogout = () => {
    const queryClient = useQueryClient()
    const { handleLogout } = useUserStore()

    return useMutation({
        mutationFn: authService.logout,
        onSuccess: () => {
            handleLogout()
            queryClient.clear() // Clear all cached data
            toast.success('Logged out successfully!')
        },
        onError: (error) => {
            // Even if logout fails on server, clear local data
            handleLogout()
            queryClient.clear()
            handleApiError(error)
        }
    })
}

// Custom hook to check if user is authenticated
export const useIsAuthenticated = () => {
    const { user, isAuthenticated, isLoading, initializeAuth, checkAuth } = useUserStore()
    const { data: profile, isLoading: profileLoading } = useGetProfile()

    // Initialize auth state on first load
    React.useEffect(() => {
        if (!isAuthenticated) {
            initializeAuth()
        }
    }, [isAuthenticated, initializeAuth])

    // Periodically check auth state
    React.useEffect(() => {
        const interval = setInterval(() => {
            checkAuth()
        }, 60000) // Check every minute

        return () => clearInterval(interval)
    }, [checkAuth])

    return {
        isAuthenticated: checkAuth(),
        user: user || profile?.data,
        isLoading: isLoading || profileLoading
    }
}

