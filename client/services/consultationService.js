import { apiClient } from '../lib/api'
import { buildQueryString } from '../lib/utils';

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
    },

    // Mark skin profile as specialist reviewed
    markSkinProfileReviewed: async (skinProfileId) => {
        return apiClient.patch(`/specialist/skin-profiles/${skinProfileId}/mark-reviewed`, {})
    },
    // Get user sessions
    getUserSessions: async (params = {}) => {
        return apiClient.get(`/sessions${buildQueryString(params)}`)
    },

    // Get user consultations
    getUserConsultations: async (params = {}) => {
        return apiClient.get(`/consultations${buildQueryString(params)}`)
    },

    // Join a session
    joinSession: async (sessionToken) => {
        return apiClient.get(`/sessions/${sessionToken}/join`);
    },

    // End a session (specialist only)
    endSession: async (sessionId) => {
        return apiClient.post(`/specialist/sessions/${sessionId}/end`);
    },

    // Cancel a session (specialist only)
    cancelSession: async (sessionId, reason) => {
        return apiClient.patch(`/specialist/sessions/${sessionId}/cancel`, { reason });
    },

    // Get admin consultations
    getAdminConsultations: async (params = {}) => {
        return apiClient.get(`/admin/consultations${buildQueryString(params)}`);
    },

    // Get admin consultation details by ID
    getAdminConsultationDetails: async (consultationId) => {
        return apiClient.get(`/admin/consultations/${consultationId}`);
    },
    // Transfer consultation to another specialist
    transferConsultation: async (consultationId, specialistId) => {
        return apiClient.patch(`/admin/consultations/${consultationId}/transfer`, { specialistId });
    }
}
