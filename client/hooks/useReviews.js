import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { reviewService, adminReviewService } from '../services/reviewService'
import { handleApiError } from '../lib/api'
import { toast } from 'sonner'

// Query keys
export const reviewKeys = {
    all: ['reviews'],
    productReviews: (productId) => ['reviews', 'product', productId],
    userReviews: (userId) => ['reviews', 'user', userId],
    adminReviews: ['reviews', 'admin']
}

// Get product reviews (public)
export const useProductReviews = (productId, params = {}) => {
    return useQuery({
        queryKey: [...reviewKeys.productReviews(productId), params],
        queryFn: () => reviewService.getProductReviews(productId, params),
        enabled: !!productId,
        staleTime: 2 * 60 * 1000, // 2 minutes
        retry: 1
    })
}

// Get user reviews (authenticated)
export const useUserReviews = (params = {}) => {
    return useQuery({
        queryKey: [...reviewKeys.userReviews('current'), params],
        queryFn: () => reviewService.getUserReviews(params),
        staleTime: 1 * 60 * 1000, // 1 minute
        retry: 1
    })
}

// Create review mutation
export const useCreateReview = () => {
    const queryClient = useQueryClient()
    
    return useMutation({
        mutationFn: reviewService.createReview,
        onSuccess: (data, variables) => {
            // Invalidate product reviews to show new review
            queryClient.invalidateQueries({
                queryKey: reviewKeys.productReviews(variables.productId)
            })
            // Invalidate user reviews
            queryClient.invalidateQueries({
                queryKey: reviewKeys.userReviews('current')
            })
            toast.success('Review created successfully!')
        },
        onError: handleApiError
    })
}

// Update review mutation
export const useUpdateReview = () => {
    const queryClient = useQueryClient()
    
    return useMutation({
        mutationFn: ({ reviewId, review, rating }) => 
            reviewService.updateReview(reviewId, { review, rating }),
        onSuccess: () => {
            // Invalidate all review queries to refresh data
            queryClient.invalidateQueries({
                queryKey: reviewKeys.all
            })
            toast.success('Review updated successfully!')
        },
        onError: handleApiError
    })
}

// Delete review mutation
export const useDeleteReview = () => {
    const queryClient = useQueryClient()
    
    return useMutation({
        mutationFn: reviewService.deleteReview,
        onSuccess: () => {
            // Invalidate all review queries to refresh data
            queryClient.invalidateQueries({
                queryKey: reviewKeys.all
            })
            toast.success('Review deleted successfully!')
        },
        onError: handleApiError
    })
}

// Admin hooks
export const useAdminReviews = (params = {}) => {
    return useQuery({
        queryKey: [...reviewKeys.adminReviews, params],
        queryFn: () => adminReviewService.getAllReviews(params),
        staleTime: 1 * 60 * 1000, // 1 minute
        retry: 1
    })
}

export const useAdminDeleteReview = () => {
    const queryClient = useQueryClient()
    
    return useMutation({
        mutationFn: adminReviewService.deleteReview,
        onSuccess: () => {
            queryClient.invalidateQueries({
                queryKey: reviewKeys.adminReviews
            })
            queryClient.invalidateQueries({
                queryKey: reviewKeys.all
            })
            toast.success('Review deleted successfully!')
        },
        onError: handleApiError
    })
}