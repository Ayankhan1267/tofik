import { apiClient } from '../lib/api'

const buildQueryString = (params = {}) => {
    const query = new URLSearchParams()
    Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
            query.append(key, String(value))
        }
    })
    const qs = query.toString()
    return qs ? `?${qs}` : ''
}

export const consultationService = {
    // Create a new consultation
    createConsultation: async (data) => {
        return apiClient.post('/consultations', data);
    },

    // Get dashboard stats
    getDashboardStats: async () => {
        return apiClient.get('/specialist/dashboard')
    },

    // Get pending consultations
    getPendingConsultations: async (params = {}) => {
        return apiClient.get(`/specialist/consultations/pending${buildQueryString(params)}`)
    },

    // Get my consultations
    getMyConsultations: async (params = {}) => {
        return apiClient.get(`/specialist/consultations/my${buildQueryString(params)}`)
    },

    // Accept consultation
    acceptConsultation: async (consultationId) => {
        return apiClient.post('/specialist/consultations/accept', { consultationId })
    },

    // Reject consultation
    rejectConsultation: async (consultationId, reason) => {
        return apiClient.post('/specialist/consultations/reject', {
            consultationId,
            reason
        })
    },

    // Get specialist sessions
    getSpecialistSessions: async (params = {}) => {
        return apiClient.get(`/specialist/sessions${buildQueryString(params)}`)
    },

    // Get consultation details by ID
    getConsultationDetails: async (consultationId) => {
        return apiClient.get(`/specialist/consultations/${consultationId}`)
    },

    // Update skin profile data
    updateSkinProfileData: async (skinProfileId, data) => {
        return apiClient.patch(`/specialist/skin-profiles/${skinProfileId}/skin-data`, data)
    },

    // Update skin profile routine
    updateSkinProfileRoutine: async (skinProfileId, routineData) => {
        return apiClient.patch(`/specialist/skin-profiles/${skinProfileId}/routine`, routineData)
    }
}
