import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { orderService } from '../services/orderServices'
import { handleApiError, adminOrderAPI } from '../lib/api'
import { toast } from 'sonner'

// Query keys
export const orderKeys = {
    all: ['orders'],
    lists: () => [...orderKeys.all, 'list'],
    list: (filters) => [...orderKeys.lists(), filters],
    details: () => [...orderKeys.all, 'detail'],
    detail: (id) => [...orderKeys.details(), id]
}

/**
 * Transform order data for API submission
 */
const transformOrderData = (orderData) => {
    // Validate required fields
    if (!orderData.items || !Array.isArray(orderData.items) || orderData.items.length === 0) {
        throw new Error('Order must contain at least one item')
    }

    if (!orderData.shippingAddress) {
        throw new Error('Shipping address is required')
    }

    // Transform cart items to API format
    const transformedItems = orderData.items.map((item) => {
        if (!item.id) {
            throw new Error('Product ID is required for each item')
        }

        let variantId = item.variantId

        if (!variantId) {
            throw new Error('Variant ID is required for each item')
        }

        const transformedItem = {
            productId: item.id,
            variantId: variantId,
            quantity: item.quantity || 1
        }

        return transformedItem
    })

    // Transform shipping address to API format
    const shippingAddress = {
        useExisting: false,
        street: orderData.shippingAddress.street || orderData.shippingAddress.roadName || '',
        city: orderData.shippingAddress.city || '',
        state: orderData.shippingAddress.state || '',
        pincode: orderData.shippingAddress.pincode || '',
        country: orderData.shippingAddress.country || 'India',
        contactName: orderData.shippingAddress.name || '',
        contactPhone: orderData.shippingAddress.phone || '',
        deliveryInstructions: orderData.shippingAddress.deliveryInstructions || '',
        landmark: orderData.shippingAddress.landmark || ''
    }

    // Validate shipping address
    const requiredAddressFields = ['street', 'city', 'state', 'pincode', 'contactName', 'contactPhone']
    for (const field of requiredAddressFields) {
        if (!shippingAddress[field] || shippingAddress[field].trim() === '') {
            throw new Error(`${field.charAt(0).toUpperCase() + field.slice(1)} is required`)
        }
    }

    // Validate pincode format
    if (!/^\d{6}$/.test(shippingAddress.pincode)) {
        throw new Error('Please enter a valid 6-digit pincode')
    }

    // Prepare order data
    const orderPayload = {
        items: transformedItems,
        type: orderData.type || 'one_time',
        shippingAddress,
        paymentMethod: orderData.paymentMethod || 'razorpay',
        notes: {
            customer: orderData.notes?.customer || ''
        }
    }

    // Add coupon code if provided
    if (orderData.couponCode) {
        orderPayload.couponCode = orderData.couponCode
    }

    return orderPayload
}

/**
 * Hook to create a new order
 * @returns {Object} Mutation object with createOrder function
 */
export const useCreateOrder = () => {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: async (orderData) => {
            const transformedData = transformOrderData(orderData)

            return orderService.createOrder(transformedData)
        },
        onSuccess: (data) => {
            // Invalidate order lists to refresh data
            queryClient.invalidateQueries({ queryKey: orderKeys.lists() })

            // Show success message
            toast.success('Order created successfully!')

            return data
        },
        onError: (error) => {
            console.error('❌ Order creation failed:', error)

            // Show error message
            const errorMessage = error.message || 'Failed to create order'
            toast.error('Order Creation Failed', {
                description: errorMessage
            })

            // Log error for debugging
            console.error('Order creation error:', error)

            throw error
        }
    })
}

/**
 * Hook to get a specific order by ID
 * @param {string} orderId - Order ID
 * @param {Object} options - Query options
 * @returns {Object} Query object with order data
 */
export const useGetOrder = (orderId, options = {}) => {
    return useQuery({
        queryKey: orderKeys.detail(orderId),
        queryFn: () => orderService.getOrder(orderId),
        enabled: !!orderId, // Only run query if orderId is provided
        staleTime: 5 * 60 * 1000, // 5 minutes
        retry: (failureCount, error) => {
            // Don't retry on 404 errors
            if (error.message === 'Order not found') {
                return false
            }
            return failureCount < 3
        },
        ...options
    })
}

/**
 * Hook to get user's order history
 * @param {Object} params - Query parameters
 * @param {Object} options - Query options
 * @returns {Object} Query object with order history data
 */
export const useGetOrderHistory = (params = {}, options = {}) => {
    return useQuery({
        queryKey: orderKeys.list(params),
        queryFn: () => orderService.getOrderHistory(params),
        staleTime: 2 * 60 * 1000, // 2 minutes
        retry: 2,
        ...options
    })
}

/**
 * Hook to cancel an order
 * @returns {Object} Mutation object with cancelOrder function
 */
export const useCancelOrder = () => {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: ({ orderId, reason }) => orderService.cancelOrder(orderId, reason),
        onSuccess: (data, variables) => {
            // Invalidate specific order and order lists
            queryClient.invalidateQueries({ queryKey: orderKeys.detail(variables.orderId) })
            queryClient.invalidateQueries({ queryKey: orderKeys.lists() })

            // Show success message
            toast.success('Order cancelled successfully!')

            return data
        },
        onError: (error) => {
            // Show error message
            const errorMessage = error.message || 'Failed to cancel order'
            toast.error('Order Cancellation Failed', {
                description: errorMessage
            })

            // Log error for debugging
            console.error('Order cancellation error:', error)

            throw error
        }
    })
}

/**
 * Hook to get order statistics (for dashboard/analytics)
 * @param {Object} options - Query options
 * @returns {Object} Query object with order statistics
 */
export const useGetOrderStats = (options = {}) => {
    return useQuery({
        queryKey: [...orderKeys.all, 'stats'],
        queryFn: () => orderService.getOrderStats(),
        staleTime: 10 * 60 * 1000, // 10 minutes
        retry: 2,
        ...options
    })
}

/**
 * Hook to retry a failed order
 * @returns {Object} Mutation object with retryOrder function
 */
export const useRetryOrder = () => {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: (orderId) => orderService.retryOrder(orderId),
        onSuccess: (data, orderId) => {
            // Invalidate specific order and order lists
            queryClient.invalidateQueries({ queryKey: orderKeys.detail(orderId) })
            queryClient.invalidateQueries({ queryKey: orderKeys.lists() })

            toast.success('Order retry initiated successfully!')

            return data
        },
        onError: (error) => {
            toast.error('Order Retry Failed', {
                description: error.message || 'Failed to retry order'
            })

            throw error
        }
    })
}

/**
 * Hook to track order status
 * @param {string} orderId - Order ID
 * @param {Object} options - Query options
 * @returns {Object} Query object with order tracking data
 */
export const useTrackOrder = (orderId, options = {}) => {
    return useQuery({
        queryKey: [...orderKeys.detail(orderId), 'tracking'],
        queryFn: () => orderService.trackOrder(orderId),
        enabled: !!orderId,
        refetchInterval: 30000, // Refetch every 30 seconds for real-time updates
        staleTime: 0, // Always consider data stale for tracking
        retry: 3,
        ...options
    })
}

/**
 * Hook to verify payment after Razorpay payment completion
 * @returns {Object} Mutation object with verifyPayment function
 */
export const useVerifyPayment = () => {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: async (paymentData) => {
            // Validate payment data
            if (!paymentData.orderId) {
                throw new Error('Order ID is required for payment verification')
            }
            if (!paymentData.razorpayPaymentId) {
                throw new Error('Razorpay payment ID is required')
            }
            if (!paymentData.razorpaySignature) {
                throw new Error('Razorpay signature is required')
            }

            return orderService.verifyPayment(paymentData)
        },
        onSuccess: (data, variables) => {
            console.log('✅ Payment verified successfully:', data)

            // Invalidate order queries to refresh data
            queryClient.invalidateQueries({ queryKey: orderKeys.detail(variables.orderId) })
            queryClient.invalidateQueries({ queryKey: orderKeys.lists() })

            // Show success message
            toast.success('Payment verified successfully!')

            return data
        },
        onError: (error) => {
            console.error('❌ Payment verification failed:', error)

            // Show error message
            const errorMessage = error.message || 'Payment verification failed'
            toast.error('Payment Verification Failed', {
                description: errorMessage
            })

            // Log error for debugging
            console.error('Payment verification error:', error)

            throw error
        }
    })
}

// ===== ADMIN HOOKS =====

/**
 * Hook to cancel an order (Admin only)
 * @returns {Object} Mutation object with cancelOrderAdmin function
 */
export const useAdminCancelOrder = () => {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: async ({ orderId, reason, processRefund = false }) => {
            // Validate inputs
            if (!orderId) {
                throw new Error('Order ID is required')
            }
            if (!reason || reason.trim() === '') {
                throw new Error('Cancellation reason is required')
            }

            return adminOrderAPI.cancelOrder(orderId, { reason, processRefund })
        },
        onSuccess: (data, variables) => {
            console.log('✅ Order cancelled successfully (Admin):', data)

            // Invalidate admin order queries to refresh data
            queryClient.invalidateQueries({ queryKey: ['admin', 'orders'] })
            queryClient.invalidateQueries({ queryKey: orderKeys.detail(variables.orderId) })
            queryClient.invalidateQueries({ queryKey: orderKeys.lists() })

            // Show success message
            toast.success('Order cancelled successfully!')

            return data
        },
        onError: (error) => {
            console.error('❌ Admin order cancellation failed:', error)

            // Show error message
            const errorMessage = error.message || 'Failed to cancel order'
            toast.error('Order Cancellation Failed', {
                description: errorMessage
            })

            throw error
        }
    })
}

/**
 * Hook to update order status (Admin only)
 * @returns {Object} Mutation object with updateOrderStatus function
 */
export const useAdminUpdateOrderStatus = () => {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: async ({ orderId, status, notes }) => {
            // Validate inputs
            if (!orderId) {
                throw new Error('Order ID is required')
            }
            if (!status) {
                throw new Error('Order status is required')
            }

            return adminOrderAPI.updateOrderStatus(orderId, { status, notes })
        },
        onSuccess: (data, variables) => {
            console.log('✅ Order status updated successfully (Admin):', data)

            // Invalidate admin order queries to refresh data
            queryClient.invalidateQueries({ queryKey: ['admin', 'orders'] })
            queryClient.invalidateQueries({ queryKey: orderKeys.detail(variables.orderId) })

            // Show success message
            toast.success('Order status updated successfully!')

            return data
        },
        onError: (error) => {
            console.error('❌ Admin order status update failed:', error)

            // Show error message
            const errorMessage = error.message || 'Failed to update order status'
            toast.error('Order Status Update Failed', {
                description: errorMessage
            })

            throw error
        }
    })
}

/**
 * Hook to process refund (Admin only)
 * @returns {Object} Mutation object with processRefund function
 */
export const useAdminProcessRefund = () => {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: async ({ orderId, refundAmount, reason }) => {
            // Validate inputs
            if (!orderId) {
                throw new Error('Order ID is required')
            }
            if (!reason || reason.trim() === '') {
                throw new Error('Refund reason is required')
            }

            return adminOrderAPI.processRefund(orderId, { refundAmount, reason })
        },
        onSuccess: (data, variables) => {
            console.log('✅ Refund processed successfully (Admin):', data)

            // Invalidate admin order queries to refresh data
            queryClient.invalidateQueries({ queryKey: ['admin', 'orders'] })
            queryClient.invalidateQueries({ queryKey: orderKeys.detail(variables.orderId) })

            // Show success message
            toast.success('Refund processed successfully!')

            return data
        },
        onError: (error) => {
            console.error('❌ Admin refund processing failed:', error)

            // Show error message
            const errorMessage = error.message || 'Failed to process refund'
            toast.error('Refund Processing Failed', {
                description: errorMessage
            })

            throw error
        }
    })
}

