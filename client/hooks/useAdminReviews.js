import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { adminReviewService } from '../services/reviewService'
import { handleApiError } from '../lib/api'
import { toast } from 'sonner'

// Query keys
export const adminReviewKeys = {
    all: ['admin', 'reviews'],
    list: (params) => [...adminReviewKeys.all, 'list', params]
}

// Get all reviews (admin)
export const useAdminReviews = (params = {}) => {
    return useQuery({
        queryKey: adminReviewKeys.list(params),
        queryFn: () => adminReviewService.getAllReviews(params),
        staleTime: 30 * 1000, // 30 seconds
        retry: 1,
        refetchOnWindowFocus: false
    })
}

// Delete review (admin)
export const useAdminDeleteReview = () => {
    const queryClient = useQueryClient()
    
    return useMutation({
        mutationFn: adminReviewService.deleteReview,
        onSuccess: () => {
            // Invalidate all admin review queries
            queryClient.invalidateQueries({
                queryKey: adminReviewKeys.all
            })
            // Also invalidate public review queries to update product pages
            queryClient.invalidateQueries({
                queryKey: ['reviews']
            })
            toast.success('Review deleted successfully!')
        },
        onError: handleApiError
    })
}

// Bulk delete reviews (if needed in the future)
export const useAdminBulkDeleteReviews = () => {
    const queryClient = useQueryClient()
    
    return useMutation({
        mutationFn: async (reviewIds) => {
            // Execute delete operations in parallel
            const deletePromises = reviewIds.map(id => adminReviewService.deleteReview(id))
            return Promise.all(deletePromises)
        },
        onSuccess: (results, reviewIds) => {
            queryClient.invalidateQueries({
                queryKey: adminReviewKeys.all
            })
            queryClient.invalidateQueries({
                queryKey: ['reviews']
            })
            toast.success(`${reviewIds.length} reviews deleted successfully!`)
        },
        onError: handleApiError
    })
}