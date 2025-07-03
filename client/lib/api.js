import { toast } from 'sonner'

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'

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
            const data = await response.json()

            if (!response.ok) {
                throw new Error(data.message || `HTTP error! status: ${response.status}`)
            }

            return data
        } catch (error) {
            // Handle network errors
            if (!navigator.onLine) {
                throw new Error('No internet connection')
            }

            // Re-throw the error for handling in the calling function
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

    delete(endpoint, options = {}) {
        return this.request(endpoint, { method: 'DELETE', ...options })
    }
}

export const apiClient = new ApiClient()

// Error handler for queries
export const handleApiError = (error) => {
    const message = error.message || 'Something went wrong'
    toast.error(message)
    console.error('API Error:', error)
}

