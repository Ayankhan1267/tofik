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

export const adminCustomerService = {
    getCustomers: async (params = {}) => {
        return apiClient.get(`/admin/customers${buildQueryString(params)}`)
    },

    getCustomerDetails: async (userId) => {
        return apiClient.get(`/admin/customers/${userId}`)
    },

    getCustomerOrders: async (userId, params = {}) => {
        return apiClient.get(`/admin/customers/${userId}/orders${buildQueryString(params)}`)
    },

    getCustomerReviews: async (userId, params = {}) => {
        return apiClient.get(`/admin/customers/${userId}/reviews${buildQueryString(params)}`)
    }
}
