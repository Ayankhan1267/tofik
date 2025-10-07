import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { tokenManager } from '../lib/api'

const useUserStore = create(
    persist(
        (set, get) => ({
            user: null,
            isAuthenticated: false,
            isLoading: false,

            setUser: (userData) => {
                set({
                    user: userData,
                    isAuthenticated: true,
                    isLoading: false
                })
            },

            setLoading: (loading) => {
                set({ isLoading: loading })
            },

            updateUser: (userData) => {
                set((state) => ({
                    user: { ...state.user, ...userData }
                }))
            },

            clearUser: () => {
                set({
                    user: null,
                    isAuthenticated: false,
                    isLoading: false
                })
                tokenManager.removeToken()
            },

            initializeAuth: () => {
                const token = tokenManager.getToken()
                if (token) {
                    set({ isAuthenticated: true })
                    return true
                } else {
                    get().clearUser()
                    return false
                }
            },

            handleLoginSuccess: (accessToken, userData = null) => {
                tokenManager.setToken(accessToken)
                set({
                    isAuthenticated: true,
                    user: userData,
                    isLoading: false
                })
            },

            handleLogout: () => {
                get().clearUser()
            },

            // Check if user is admin (super admin only)
            isAdmin: () => {
                const { user } = get()
                return user?.role === 'admin'
            },

            // Check if user has any admin role
            isAdminUser: () => {
                const { user } = get()
                const adminRoles = [
                    'admin', 'site-admin', 'catalog-manager', 'content-manager',
                    'marketing-manager', 'orders-support', 'finance', 'inventory-ops', 'external-auditor'
                ]
                return adminRoles.includes(user?.role)
            },

            // Check if user has specific role
            hasRole: (role) => {
                const { user } = get()
                return user?.role === role
            },

            // Check if user has any of the specified roles
            hasAnyRole: (roles) => {
                const { user } = get()
                return roles.includes(user?.role)
            },

            // Get user role
            getUserRole: () => {
                const { user } = get()
                return user?.role
            },

            // Check if user is authenticated
            checkAuth: () => {
                const { isAuthenticated } = get()
                const token = tokenManager.getToken()

                // If we think we're authenticated but token is expired, clear state
                if (isAuthenticated && !token) {
                    get().clearUser()
                    return false
                }

                return isAuthenticated && token
            },

            // Handle token expiration
            handleTokenExpiration: () => {
                get().clearUser()
                // Redirect to login if we're on an admin page
                if (typeof window !== 'undefined' && window.location.pathname.startsWith('/admin')) {
                    window.location.href = '/'
                }
            },

            // Preserve auth state during payment
            preserveAuthDuringPayment: () => {
                const { user, isAuthenticated } = get()
                const token = tokenManager.getToken()

                // Store auth state in session storage as backup during payment
                if (typeof window !== 'undefined' && user && isAuthenticated && token) {
                    sessionStorage.setItem(
                        'payment_auth_backup',
                        JSON.stringify({
                            user,
                            isAuthenticated,
                            token,
                            timestamp: Date.now()
                        })
                    )
                    console.log('🔐 Auth state backed up for payment')
                }
            },

            // Restore auth state after payment
            restoreAuthAfterPayment: () => {
                const { user, isAuthenticated } = get()
                const token = tokenManager.getToken()

                // If auth state is lost, try to restore from backup
                if ((!user || !isAuthenticated || !token) && typeof window !== 'undefined') {
                    const backup = sessionStorage.getItem('payment_auth_backup')
                    if (backup) {
                        try {
                            const authBackup = JSON.parse(backup)
                            // Only restore if backup is less than 30 minutes old
                            if (Date.now() - authBackup.timestamp < 30 * 60 * 1000) {
                                console.log('🔐 Restoring auth state after payment')
                                tokenManager.setToken(authBackup.token)
                                set({
                                    user: authBackup.user,
                                    isAuthenticated: authBackup.isAuthenticated
                                })
                                sessionStorage.removeItem('payment_auth_backup')
                                return true
                            } else {
                                sessionStorage.removeItem('payment_auth_backup')
                            }
                        } catch (error) {
                            console.error('Failed to restore auth backup:', error)
                            sessionStorage.removeItem('payment_auth_backup')
                        }
                    }
                }
                return false
            }
        }),
        {
            name: 'user-storage',
            partialize: (state) => ({
                user: state.user,
                isAuthenticated: state.isAuthenticated
            })
        }
    )
)

// Listen for token expiration events
if (typeof window !== 'undefined') {
    window.addEventListener('token-expired', () => {
        useUserStore.getState().handleTokenExpiration()
    })
}

export default useUserStore

