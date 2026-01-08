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

export const specialistService = {
    getAllSpecialists: async (params = {}) => {
        return apiClient.get(`/admin/specialists${buildQueryString(params)}`)
    },

    getSpecialistById: async (specialistId) => {
        return apiClient.get(`/admin/specialists/${specialistId}`)
    },

    createSpecialist: async (specialistData) => {
        return apiClient.post('/admin/specialists', specialistData)
    },

    updateSpecialist: async (specialistId, specialistData) => {
        return apiClient.put(`/admin/specialists/${specialistId}`, specialistData)
    },

    deleteSpecialist: async (specialistId) => {
        return apiClient.delete(`/admin/specialists/${specialistId}`)
    },

    getSpecialistStats: async () => {
        return apiClient.get('/admin/specialists/stats')
    }
}
