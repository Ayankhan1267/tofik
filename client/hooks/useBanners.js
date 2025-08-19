import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { bannerService } from '@/services/bannerService'
import { toast } from 'sonner'

// Query Keys
const BANNER_KEYS = {
    all: ['banners'],
    lists: () => [...BANNER_KEYS.all, 'list'],
    list: (params) => [...BANNER_KEYS.lists(), params],
    details: () => [...BANNER_KEYS.all, 'detail'],
    detail: (id) => [...BANNER_KEYS.details(), id],
    active: () => [...BANNER_KEYS.all, 'active']
}

// Hooks for Admin Banner Management
export const useAdminBanners = (params = {}) => {
    return useQuery({
        queryKey: BANNER_KEYS.list(params),
        queryFn: () => bannerService.getAllBanners(params),
        select: (data) => data?.data,
        staleTime: 5 * 60 * 1000, // 5 minutes
    })
}

export const useBanner = (id) => {
    return useQuery({
        queryKey: BANNER_KEYS.detail(id),
        queryFn: () => bannerService.getBannerById(id),
        select: (data) => data?.data,
        enabled: !!id,
        staleTime: 5 * 60 * 1000,
    })
}

export const useCreateBanner = () => {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: bannerService.createBanner,
        onSuccess: (data) => {
            queryClient.invalidateQueries({ queryKey: BANNER_KEYS.lists() })
            queryClient.invalidateQueries({ queryKey: BANNER_KEYS.active() })
            toast.success('Banner created successfully')
        },
        onError: (error) => {
            const message = error?.response?.data?.message || 'Failed to create banner'
            toast.error(message)
        }
    })
}

export const useUpdateBanner = () => {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: ({ id, data }) => bannerService.updateBanner(id, data),
        onSuccess: (data, variables) => {
            queryClient.invalidateQueries({ queryKey: BANNER_KEYS.lists() })
            queryClient.invalidateQueries({ queryKey: BANNER_KEYS.detail(variables.id) })
            queryClient.invalidateQueries({ queryKey: BANNER_KEYS.active() })
            toast.success('Banner updated successfully')
        },
        onError: (error) => {
            const message = error?.response?.data?.message || 'Failed to update banner'
            toast.error(message)
        }
    })
}

export const useToggleBannerStatus = () => {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: ({ id, isActive }) => bannerService.toggleBannerStatus(id, isActive),
        onSuccess: (data, variables) => {
            queryClient.invalidateQueries({ queryKey: BANNER_KEYS.lists() })
            queryClient.invalidateQueries({ queryKey: BANNER_KEYS.detail(variables.id) })
            queryClient.invalidateQueries({ queryKey: BANNER_KEYS.active() })
            const status = variables.isActive ? 'activated' : 'deactivated'
            toast.success(`Banner ${status} successfully`)
        },
        onError: (error) => {
            const message = error?.response?.data?.message || 'Failed to update banner status'
            toast.error(message)
        }
    })
}

export const useDeleteBanner = () => {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: bannerService.deleteBanner,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: BANNER_KEYS.lists() })
            queryClient.invalidateQueries({ queryKey: BANNER_KEYS.active() })
            toast.success('Banner deleted successfully')
        },
        onError: (error) => {
            const message = error?.response?.data?.message || 'Failed to delete banner'
            toast.error(message)
        }
    })
}

// Hook for Public Active Banner (for frontend display)
export const useActiveBanner = () => {
    return useQuery({
        queryKey: BANNER_KEYS.active(),
        queryFn: bannerService.getActiveBanner,
        select: (data) => data?.data,
        staleTime: 10 * 60 * 1000, // 10 minutes
        retry: false, // Don't retry if there's no active banner
    })
}