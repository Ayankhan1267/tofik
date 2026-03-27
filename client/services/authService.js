import { apiClient } from '../lib/api'

export const authService = {
    // Send OTP to phone number
    login: async (phoneNumber) => {
        return apiClient.post('/auth/login', { phoneNumber })
    },

    // Verify OTP and get access token
    verifyOtp: async (phoneNumber, otp) => {
        return apiClient.post('/auth/verify-otp', { phoneNumber, otp })
    },

    // Get current user profile
    getProfile: async () => {
        return apiClient.get('/auth/me')
    },

    // Update user profile
    updateProfile: async (profileData) => {
        return apiClient.post('/auth/update-profile', profileData)
    },

    // Add address
    addAddress: async (addressData) => {
        return apiClient.post('/auth/address', addressData)
    },

    // Update address
    updateAddress: async (addressId, addressData) => {
        return apiClient.post(`/auth/address/${addressId}`, addressData)
    },

    // Delete address
    deleteAddress: async (addressId) => {
        return apiClient.delete(`/auth/address/${addressId}`)
    },

    // Get notification preferences
    getNotificationPreferences: async () => {
        return apiClient.get('/auth/notification-preferences')
    },

    // Update notification preferences
    updateNotificationPreferences: async (prefs) => {
        return apiClient.put('/auth/notification-preferences', prefs)
    },

    // Logout
    logout: async () => {
        return apiClient.post('/auth/logout')
    }
}
