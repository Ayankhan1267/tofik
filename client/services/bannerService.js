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

export const bannerService = {
    // Admin Banner Management
    createBanner: (bannerData) => {
        return apiClient.post('/admin/banners', bannerData)
    },

    getAllBanners: (params = {}) => {
        return apiClient.get(`/admin/banners${buildQueryString(params)}`)
    },

    getBannerById: (id) => {
        return apiClient.get(`/admin/banners/${id}`)
    },

    updateBanner: (id, bannerData) => {
        return apiClient.put(`/admin/banners/${id}`, bannerData)
    },

    toggleBannerStatus: (id, isActive) => {
        return apiClient.patch(`/admin/banners/${id}/status`, { isActive })
    },

    deleteBanner: (id) => {
        return apiClient.delete(`/admin/banners/${id}`)
    },

    // Public API (for frontend display)
    getActiveBanner: () => {
        return apiClient.get('/banners/active')
    }
}