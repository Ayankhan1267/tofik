import { useMutation } from '@tanstack/react-query'
import { apiClient } from '@/lib/api'
import { handleApiError } from '@/lib/api'
import { toast } from 'sonner'

// Apply coupon mutation
export const useApplyCoupon = () => {
    return useMutation({
        mutationFn: ({ code, orderAmount, userId, productIds }) => {
            const payload = {
                code: code.toUpperCase(),
                orderAmount
            }

            // Add optional fields if provided
            if (userId) {
                payload.userId = userId
            }

            if (productIds && productIds.length > 0) {
                payload.productIds = productIds
            }

            return apiClient.post('/coupons/apply', payload)
        },
        onError: (error) => {
            // Handle specific coupon errors
            const message = error.message || 'Failed to apply coupon'
            toast.error(message)
            console.error('Coupon application error:', error)
        }
    })
}

// Validate coupon mutation
export const useValidateCoupon = () => {
    return useMutation({
        mutationFn: ({ code }) => {
            return apiClient.post('/coupons/validate', {
                code: code.toUpperCase()
            })
        },
        onError: (error) => {
            const message = error.message || 'Failed to validate coupon'
            toast.error(message)
            console.error('Coupon validation error:', error)
        }
    })
}
