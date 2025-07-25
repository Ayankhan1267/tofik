import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { apiClient } from '@/lib/api'
import { toast } from 'sonner'

// Query keys for admin orders
export const adminOrderKeys = {
    all: ['admin-orders'],
    lists: () => [...adminOrderKeys.all, 'list'],
    list: (filters) => [...adminOrderKeys.lists(), filters],
    details: () => [...adminOrderKeys.all, 'detail'],
    detail: (id) => [...adminOrderKeys.details(), id]
}

/**
 * Hook to get all orders for admin
 * @param {Object} filters - Filter parameters
 * @param {Object} options - Query options
 * @returns {Object} Query object with orders data
 */
export const useGetAdminOrders = (filters = {}, options = {}) => {
    return useQuery({
        queryKey: adminOrderKeys.list(filters),
        queryFn: async () => {
            const searchParams = new URLSearchParams()
            Object.entries(filters).forEach(([key, value]) => {
                if (value !== undefined && value !== null && value !== '') {
                    searchParams.append(key, value)
                }
            })
            return apiClient.get(`/admin/orders?${searchParams.toString()}`)
        },
        staleTime: 30000, // 30 seconds
        retry: 2,
        ...options
    })
}

/**
 * Hook to get a specific order by ID (admin)
 * @param {string} orderId - Order ID
 * @param {Object} options - Query options
 * @returns {Object} Query object with order data
 */
export const useGetAdminOrder = (orderId, options = {}) => {
    return useQuery({
        queryKey: adminOrderKeys.detail(orderId),
        queryFn: () => apiClient.get(`/admin/orders/${orderId}`),
        enabled: !!orderId,
        staleTime: 5 * 60 * 1000, // 5 minutes
        retry: (failureCount, error) => {
            if (error.message === 'Order not found') {
                return false
            }
            return failureCount < 3
        },
        ...options
    })
}

/**
 * Hook to update order status (admin)
 * @returns {Object} Mutation object with updateOrderStatus function
 */
export const useUpdateOrderStatus = () => {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: ({ orderId, status, notes }) => apiClient.patch(`/admin/orders/${orderId}/status`, { status, notes }),
        onSuccess: (data, variables) => {
            // Invalidate specific order and order lists
            queryClient.invalidateQueries({ queryKey: adminOrderKeys.detail(variables.orderId) })
            queryClient.invalidateQueries({ queryKey: adminOrderKeys.lists() })

            toast.success('Order status updated successfully!')
            return data
        },
        onError: (error) => {
            toast.error('Failed to update order status', {
                description: error.message || 'An error occurred while updating the order status'
            })
            throw error
        }
    })
}

/**
 * Hook to cancel order (admin)
 * @returns {Object} Mutation object with cancelOrder function
 */
export const useCancelAdminOrder = () => {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: ({ orderId, reason, processRefund }) => apiClient.patch(`/admin/orders/${orderId}/cancel`, { reason, processRefund }),
        onSuccess: (data, variables) => {
            // Invalidate specific order and order lists
            queryClient.invalidateQueries({ queryKey: adminOrderKeys.detail(variables.orderId) })
            queryClient.invalidateQueries({ queryKey: adminOrderKeys.lists() })

            toast.success('Order cancelled successfully!')
            return data
        },
        onError: (error) => {
            toast.error('Failed to cancel order', {
                description: error.message || 'An error occurred while cancelling the order'
            })
            throw error
        }
    })
}

/**
 * Hook to process refund (admin)
 * @returns {Object} Mutation object with processRefund function
 */
export const useProcessRefund = () => {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: ({ orderId, refundAmount, reason, refundId }) =>
            apiClient.post(`/admin/orders/${orderId}/refund`, {
                refundAmount,
                reason,
                refundId
            }),
        onSuccess: (data, variables) => {
            // Invalidate specific order and order lists
            queryClient.invalidateQueries({ queryKey: adminOrderKeys.detail(variables.orderId) })
            queryClient.invalidateQueries({ queryKey: adminOrderKeys.lists() })

            toast.success('Refund processed successfully!')
            return data
        },
        onError: (error) => {
            toast.error('Failed to process refund', {
                description: error.message || 'An error occurred while processing the refund'
            })
            throw error
        }
    })
}

/**
 * Hook to bulk update orders (admin)
 * @returns {Object} Mutation object with bulkUpdateOrders function
 */
export const useBulkUpdateOrders = () => {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: ({ orderIds, updates }) => apiClient.patch('/admin/orders/bulk-update', { orderIds, updates }),
        onSuccess: (data, variables) => {
            // Invalidate all order queries
            queryClient.invalidateQueries({ queryKey: adminOrderKeys.all })

            toast.success(`Successfully updated ${variables.orderIds.length} orders!`)
            return data
        },
        onError: (error) => {
            toast.error('Failed to bulk update orders', {
                description: error.message || 'An error occurred while updating orders'
            })
            throw error
        }
    })
}

/**
 * Hook to get order analytics (admin)
 * @param {Object} options - Query options
 * @returns {Object} Query object with analytics data
 */
export const useGetOrderAnalytics = (options = {}) => {
    return useQuery({
        queryKey: [...adminOrderKeys.all, 'analytics'],
        queryFn: () => apiClient.get('/admin/orders/analytics'),
        staleTime: 10 * 60 * 1000, // 10 minutes
        retry: 2,
        ...options
    })
}
