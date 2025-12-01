import { toast } from 'sonner'

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'https://qa.rabtnaturals.com:8443/api'

// Token management
export const tokenManager = {
    getToken: () => {
        if (typeof window !== 'undefined') {
            return localStorage.getItem('accessToken')
        }
        return null
    },

    setToken: (token) => {
        if (typeof window !== 'undefined') {
            localStorage.setItem('accessToken', token)
        }
    },

    removeToken: () => {
        if (typeof window !== 'undefined') {
            localStorage.removeItem('accessToken')
        }
    }
}

// API client with error handling
class ApiClient {
    constructor(baseURL = API_BASE_URL) {
        this.baseURL = baseURL
    }

    async request(endpoint, options = {}) {
        const url = `${this.baseURL}/v1${endpoint}`
        const token = tokenManager.getToken()

        const config = {
            headers: {
                ...(token && { Authorization: `Bearer ${token}` }),
                ...options.headers
            },
            ...options
        }

        // Only set Content-Type and stringify for non-FormData requests
        if (config.body && typeof config.body === 'object' && !(config.body instanceof FormData)) {
            config.headers['Content-Type'] = 'application/json'
            config.body = JSON.stringify(config.body)
        }

        try {
            const response = await fetch(url, config)
            // Gracefully handle non-JSON responses or empty body
            const data = await response.text().then((text) => (text ? JSON.parse(text) : {}))

            if (!response.ok) {
                // Debug logging for order and payment verification errors
                if (endpoint === '/orders' || endpoint === '/orders/verify-payment') {
                    console.error(`❌ ${endpoint} Request Failed:`, {
                        status: response.status,
                        statusText: response.statusText,
                        responseData: data
                    })
                }

                // Special handling for unauthorized requests
                // Don't clear token for payment verification endpoints as they might fail due to other reasons
                if (response.status === 401 && !endpoint.includes('/verify-payment')) {
                    // tokenManager.removeToken()
                    if (typeof window !== 'undefined') {
                        window.dispatchEvent(new Event('token-expired'))
                    }
                }
                throw new Error(data.message || `HTTP error! status: ${response.status}`)
            }

            return data
        } catch (error) {
            // Handle network errors
            if (typeof window !== 'undefined' && !window.navigator.onLine) {
                toast.error('No internet connection')
                // Don't re-throw network errors if a toast is already shown
                return Promise.reject(new Error('No internet connection'))
            }

            // Re-throw the error for handling in react-query, etc.
            throw error
        }
    }

    get(endpoint, options = {}) {
        return this.request(endpoint, { method: 'GET', ...options })
    }

    post(endpoint, data, options = {}) {
        return this.request(endpoint, {
            method: 'POST',
            body: data,
            ...options
        })
    }

    put(endpoint, data, options = {}) {
        return this.request(endpoint, {
            method: 'PUT',
            body: data,
            ...options
        })
    }

    patch(endpoint, data, options = {}) {
        return this.request(endpoint, {
            method: 'PATCH',
            body: data,
            ...options
        })
    }

    delete(endpoint, options = {}) {
        return this.request(endpoint, { method: 'DELETE', ...options })
    }
}

export const apiClient = new ApiClient()

// Admin order operations
export const adminOrderAPI = {
    // Cancel order (admin only)
    cancelOrder: async (orderId, { reason, processRefund = false }) => {
        return apiClient.patch(`/admin/orders/${orderId}/cancel`, {
            reason,
            processRefund
        })
    },

    // Update order status (admin only)
    updateOrderStatus: async (orderId, { status, notes }) => {
        return apiClient.patch(`/admin/orders/${orderId}/status`, {
            status,
            notes
        })
    },

    // Process refund (admin only)
    processRefund: async (orderId, { refundAmount, reason }) => {
        const payload = { reason }
        if (refundAmount !== undefined) {
            payload.refundAmount = refundAmount
        }
        return apiClient.post(`/admin/orders/${orderId}/refund`, payload)
    }
}

// Admin team operations
export const adminTeamAPI = {
    // Get all team members
    getAllTeamMembers: async (params = {}) => {
        const queryString = new URLSearchParams()
        Object.entries(params).forEach(([key, value]) => {
            if (value !== undefined && value !== null && value !== '') {
                queryString.append(key, String(value))
            }
        })
        const qs = queryString.toString()
        return apiClient.get(`/admin/team${qs ? `?${qs}` : ''}`)
    },

    // Get team member by ID
    getTeamMember: async (memberId) => {
        return apiClient.get(`/admin/team/${memberId}`)
    },

    // Create new team member
    createTeamMember: async (memberData) => {
        return apiClient.post('/admin/team', memberData)
    },

    // Update team member
    updateTeamMember: async (memberId, memberData) => {
        return apiClient.put(`/admin/team/${memberId}`, memberData)
    },

    // Delete team member
    deleteTeamMember: async (memberId) => {
        return apiClient.delete(`/admin/team/${memberId}`)
    },

    // Get all available roles
    getRoles: async () => {
        return apiClient.get('/admin/team/roles')
    },

    // Get permissions for a specific role
    getRolePermissions: async (role) => {
        return apiClient.get(`/admin/team/roles/${role}/permissions`)
    },

    // Toggle team member status
    toggleStatus: async (memberId, isActive) => {
        return apiClient.put(`/admin/team/${memberId}`, { isActive: !isActive })
    }
}

// Error handler for queries
export const handleApiError = (error) => {
    const message = error.message || 'Something went wrong'
    toast.error(message.length > 50 ? message.substring(0, 50) + '...' : message)
    console.error('API Error:', error)
}

