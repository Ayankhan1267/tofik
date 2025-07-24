import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { apiClient } from '@/lib/api'
import { handleApiError } from '@/lib/api'

// Query Keys
export const adminCouponsQueryKeys = {
    all: ['admin', 'coupons'],
    lists: () => [...adminCouponsQueryKeys.all, 'list'],
    list: (filters) => [...adminCouponsQueryKeys.lists(), { filters }],
    details: () => [...adminCouponsQueryKeys.all, 'detail'],
    detail: (id) => [...adminCouponsQueryKeys.details(), id],
    analytics: () => [...adminCouponsQueryKeys.all, 'analytics']
}

// Get all coupons with filters
export const useAdminCoupons = (params = {}) => {
    return useQuery({
        queryKey: adminCouponsQueryKeys.list(params),
        queryFn: () => apiClient.get('/admin/coupons', { params }),
        staleTime: 2 * 60 * 1000, // 2 minutes
        gcTime: 5 * 60 * 1000, // 5 minutes
        retry: (failureCount, error) => {
            if (error?.status >= 400 && error?.status < 500) {
                return false
            }
            return failureCount < 3
        },
        onError: handleApiError
    })
}

// Get coupon by ID
export const useAdminCoupon = (id) => {
    return useQuery({
        queryKey: adminCouponsQueryKeys.detail(id),
        queryFn: () => apiClient.get(`/admin/coupons/${id}`),
        enabled: !!id,
        staleTime: 5 * 60 * 1000,
        gcTime: 10 * 60 * 1000,
        retry: (failureCount, error) => {
            if (error?.status >= 400 && error?.status < 500) {
                return false
            }
            return failureCount < 3
        },
        onError: handleApiError
    })
}

// Get coupon analytics
export const useCouponAnalytics = () => {
    return useQuery({
        queryKey: adminCouponsQueryKeys.analytics(),
        queryFn: () => apiClient.get('/admin/coupons/analytics'),
        staleTime: 5 * 60 * 1000,
        gcTime: 10 * 60 * 1000,
        retry: (failureCount, error) => {
            if (error?.status >= 400 && error?.status < 500) {
                return false
            }
            return failureCount < 3
        },
        onError: handleApiError
    })
}

// Create coupon mutation
export const useCreateCoupon = () => {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: (couponData) => apiClient.post('/admin/coupons', couponData),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: adminCouponsQueryKeys.lists() })
            queryClient.invalidateQueries({ queryKey: adminCouponsQueryKeys.analytics() })
        },
        onError: handleApiError
    })
}

// Update coupon mutation
export const useUpdateCoupon = () => {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: ({ id, data }) => apiClient.put(`/admin/coupons/${id}`, data),
        onSuccess: (_, { id }) => {
            queryClient.invalidateQueries({ queryKey: adminCouponsQueryKeys.lists() })
            queryClient.invalidateQueries({ queryKey: adminCouponsQueryKeys.detail(id) })
            queryClient.invalidateQueries({ queryKey: adminCouponsQueryKeys.analytics() })
        },
        onError: handleApiError
    })
}

// Delete coupon mutation
export const useDeleteCoupon = () => {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: (id) => apiClient.delete(`/admin/coupons/${id}`),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: adminCouponsQueryKeys.lists() })
            queryClient.invalidateQueries({ queryKey: adminCouponsQueryKeys.analytics() })
        },
        onError: handleApiError
    })
}

// Toggle coupon status mutation
export const useToggleCouponStatus = () => {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: ({ id, isActive }) => apiClient.put(`/admin/coupons/${id}`, { isActive }),
        onSuccess: (_, { id }) => {
            queryClient.invalidateQueries({ queryKey: adminCouponsQueryKeys.lists() })
            queryClient.invalidateQueries({ queryKey: adminCouponsQueryKeys.detail(id) })
            queryClient.invalidateQueries({ queryKey: adminCouponsQueryKeys.analytics() })
        },
        onError: handleApiError
    })
}
