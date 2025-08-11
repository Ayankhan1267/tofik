import { apiClient } from '../lib/api'

const buildQueryString = (params = {}) => {
    const query = new URLSearchParams()
    Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
            query.append(key, value)
        }
    })
    const qs = query.toString()
    return qs ? `?${qs}` : ''
}

export const adminDashboardService = {
    getDashboardStats: async (params = {}) => {
        return apiClient.get(`/admin/dashboard/stats${buildQueryString(params)}`)
    },

    getAnalyticsStats: async (params = {}) => {
        return apiClient.get(`/admin/dashboard/analytics${buildQueryString(params)}`)
    }
}
