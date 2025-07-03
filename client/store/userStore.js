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

            // Check if user is admin
            isAdmin: () => {
                const { user } = get()
                return user?.role === 'admin' || user?.isAdmin === true
            },

            // Check if user has specific permission
            hasPermission: (permission) => {
                const { user } = get()
                return user?.permissions?.includes(permission) || get().isAdmin()
            },

            // Check if user is authenticated
            checkAuth: () => {
                const { isAuthenticated } = get()
                return isAuthenticated && tokenManager.getToken()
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

export default useUserStore

