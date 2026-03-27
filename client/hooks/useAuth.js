'use client';

import React from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { authService } from '../services/authService'
import { tokenManager, handleApiError } from '../lib/api'
import { toast } from 'sonner'
import useUserStore from '../store/userStore'
import { useRouter, usePathname } from 'next/navigation'

// Query keys
export const authKeys = {
    profile: ['auth', 'profile']
}

// Get user profile query
export const useGetProfile = () => {
    const { setUser, clearUser, setLoading } = useUserStore()
    const router = useRouter()
    const pathname = usePathname()

    // Helper to check if a user with a specific role is on a public path
    const isPrivilegedUserOnPublicPath = (role) => {
        const publicPaths = ['/', '/about', '/products', '/privacy', '/refund-policy', '/shipping-policy', '/terms'];
        const isPublic = publicPaths.includes(pathname) || pathname.startsWith('/products/');
        
        if (!isPublic) return false;

        if (role === 'specialist') return true;
        
        const adminRoles = ['admin', 'site-admin', 'catalog-manager', 'content-manager', 'marketing-manager', 'orders-support', 'finance', 'inventory-ops', 'external-auditor'];
        if (adminRoles.includes(role)) return true;

        return false;
    }

    return useQuery({
        queryKey: authKeys.profile,
        queryFn: authService.getProfile,
        enabled: !!tokenManager.getToken(),
        retry: false,
        staleTime: 0, // 5 minutes
        refetchOnWindowFocus: true,
        onSuccess: (data) => {
            if (data?.data) {
                const user = data.data;
                setUser(user);

                // Redirect based on role
                const adminRoles = ['admin', 'site-admin', 'catalog-manager', 'content-manager', 'marketing-manager', 'orders-support', 'finance', 'inventory-ops', 'external-auditor'];
                if (adminRoles.includes(user.role) && !pathname.startsWith('/admin')) {
                    router.replace('/admin');
                } else if (user.role === 'skin-specialist' && !pathname.startsWith('/specialist')) {
                    router.replace('/specialist');
                }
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
            toast.success('OTP sent')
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
                toast.success('Login successful')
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
            toast.success('Profile updated')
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
            toast.success('Address added')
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
            toast.success('Address updated')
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
            toast.success('Address deleted')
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
            toast.success('Logged out')
        },
        onError: (error) => {
            // Even if logout fails on server, clear local data
            handleLogout()
            queryClient.clear()
            handleApiError(error)
        }
    })
}

// Get notification preferences query
export const useGetNotificationPreferences = () => {
    return useQuery({
        queryKey: ['notificationPreferences'],
        queryFn: authService.getNotificationPreferences,
        enabled: !!tokenManager.getToken(),
        retry: false,
        staleTime: 60000,
    })
}

// Update notification preferences mutation
export const useUpdateNotificationPreferences = () => {
    const queryClient = useQueryClient()
    return useMutation({
        mutationFn: authService.updateNotificationPreferences,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['notificationPreferences'] })
            toast.success('Preferences saved')
        },
        onError: handleApiError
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

