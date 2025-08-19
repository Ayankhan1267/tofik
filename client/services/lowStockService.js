import { apiClient } from '@/lib/api'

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

export const lowStockService = {
    // Get low stock alerts with pagination and filters
    getLowStockAlerts: (params = {}) => {
        return apiClient.get(`/admin/inventory/low-stock${buildQueryString(params)}`)
    },

    // Get stock summary by category
    getStockSummary: (params = {}) => {
        return apiClient.get(`/admin/inventory/stock-summary${buildQueryString(params)}`)
    }
}