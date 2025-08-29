import { apiClient } from '@/lib/api'

// Review Services
export const reviewService = {
    // Create a new review (only for authenticated users)
    createReview: ({ productId, review, rating, orderId }) => {
        const payload = {
            productId,
            review,
            rating
        }
        // Only include orderId if provided
        if (orderId) {
            payload.orderId = orderId
        }
        return apiClient.post('/reviews', payload)
    },

    // Get user's reviews
    getUserReviews: (params = {}) => {
        const searchParams = new URLSearchParams()
        Object.entries(params).forEach(([key, value]) => {
            if (value !== undefined && value !== null && value !== '') {
                searchParams.append(key, value)
            }
        })
        return apiClient.get(`/reviews?${searchParams.toString()}`)
    },

    // Get reviews for a specific product (public)
    getProductReviews: (productId, params = {}) => {
        const searchParams = new URLSearchParams()
        Object.entries(params).forEach(([key, value]) => {
            if (value !== undefined && value !== null && value !== '') {
                searchParams.append(key, value)
            }
        })
        return apiClient.get(`/reviews/product/${productId}?${searchParams.toString()}`)
    },

    // Update a review (only for review owner)
    updateReview: (reviewId, { review, rating }) => {
        return apiClient.put(`/reviews/${reviewId}`, {
            review,
            rating
        })
    },

    // Delete a review (only for review owner)
    deleteReview: (reviewId) => {
        return apiClient.delete(`/reviews/${reviewId}`)
    }
}

// Admin Review Services
export const adminReviewService = {
    // Get all reviews (admin only)
    getAllReviews: (params = {}) => {
        const searchParams = new URLSearchParams()
        Object.entries(params).forEach(([key, value]) => {
            if (value !== undefined && value !== null && value !== '') {
                searchParams.append(key, value)
            }
        })
        return apiClient.get(`/admin/reviews?${searchParams.toString()}`)
    },

    // Delete any review (admin only)
    deleteReview: (reviewId) => {
        return apiClient.delete(`/admin/reviews/${reviewId}`)
    }
}