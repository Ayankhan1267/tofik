import { apiClient } from '../lib/api'

export const skinAnalysisService = {
    // Submit quiz answers + camera images → trigger AI analysis
    submitAnalysis: async (data) => {
        return apiClient.post('/skin-analysis', data)
    },

    // Get user's skin analysis result + pricing info
    getSkinAnalysis: async () => {
        return apiClient.get('/skin-analysis')
    },

    // Get available consultation slots (next 7 days)
    getAvailableSlots: async () => {
        return apiClient.get('/skin-analysis/slots')
    },

    // Create Razorpay order for consultation
    createConsultationOrder: async (type) => {
        return apiClient.post('/skin-analysis/consultation-order', { type })
    },

    // Verify Razorpay payment + book consultation
    verifyBookingPayment: async (data) => {
        return apiClient.post('/skin-analysis/verify-booking', data)
    },

    // Poll waiting status for instant consultation
    getWaitingStatus: async (consultationId) => {
        return apiClient.get(`/skin-analysis/waiting?consultationId=${consultationId}`)
    }
}
