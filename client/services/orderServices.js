import { apiClient } from '../lib/api'

export const orderService = {
    // Create a new order
    createOrder: async (orderData) => {
        return apiClient.post('/orders', orderData)
    },

    // Verify payment
    verifyPayment: async (paymentData) => {
        console.log('🔍 Verifying payment with data:', paymentData)
        return apiClient.post('/orders/verify-payment', paymentData)
    },

    // Get order by ID
    getOrder: async (orderId) => {
        return apiClient.get(`/orders/${orderId}`)
    },

    // Get user's order history
    getOrderHistory: async (params = {}) => {
        const searchParams = new URLSearchParams()
        Object.entries(params).forEach(([key, value]) => {
            if (value !== undefined && value !== null && value !== '') {
                searchParams.append(key, value)
            }
        })
        return apiClient.get(`/orders?${searchParams.toString()}`)
    },

    // Cancel an order
    cancelOrder: async (orderId, reason = '') => {
        return apiClient.patch(`/orders/${orderId}/cancel`, { reason })
    },

    // Get order statistics
    getOrderStats: async () => {
        return apiClient.get('/orders/stats')
    },

    // Retry a failed order
    retryOrder: async (orderId) => {
        return apiClient.post(`/orders/${orderId}/retry`)
    },

    // Track order status
    trackOrder: async (orderId) => {
        return apiClient.get(`/orders/${orderId}/track`)
    }
}

// Admin Order Services
export const adminOrderService = {
    // Get all orders (admin)
    getAllOrders: async (params = {}) => {
        const searchParams = new URLSearchParams()
        Object.entries(params).forEach(([key, value]) => {
            if (value !== undefined && value !== null && value !== '') {
                searchParams.append(key, value)
            }
        })
        return apiClient.get(`/admin/orders?${searchParams.toString()}`)
    },

    // Get order by ID (admin)
    getOrderById: async (orderId) => {
        return apiClient.get(`/admin/orders/${orderId}`)
    },

    // Update order status (admin)
    updateOrderStatus: async (orderId, status) => {
        return apiClient.patch(`/admin/orders/${orderId}/status`, { status })
    },

    // Update order shipping details (admin)
    updateOrderShipping: async (orderId, shippingData) => {
        return apiClient.patch(`/admin/orders/${orderId}/shipping`, shippingData)
    },

    // Get order analytics (admin)
    getOrderAnalytics: async () => {
        return apiClient.get('/admin/orders/analytics')
    },

    // Bulk update orders (admin)
    bulkUpdateOrders: async (orderIds, updates) => {
        return apiClient.patch('/admin/orders/bulk-update', { orderIds, updates })
    }
}

