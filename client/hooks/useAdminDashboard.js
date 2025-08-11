import { useQuery } from '@tanstack/react-query'
import { adminDashboardService } from '../services/adminDashboardService'
import { handleApiError } from '../lib/api'

export const adminDashboardKeys = {
    root: ['admin', 'dashboard'],
    stats: (params) => [...adminDashboardKeys.root, 'stats', params ?? {}],
    analytics: (params) => [...adminDashboardKeys.root, 'analytics', params ?? {}]
}

export const useDashboardStats = (params) => {
    return useQuery({
        queryKey: adminDashboardKeys.stats(params),
        queryFn: async () => {
            try {
                const res = await adminDashboardService.getDashboardStats(params)
                return res?.data
            } catch (err) {
                handleApiError(err)
                throw err
            }
        },
        staleTime: 60 * 1000,
        refetchOnWindowFocus: false
    })
}

export const useAnalyticsStats = (params) => {
    return useQuery({
        queryKey: adminDashboardKeys.analytics(params),
        queryFn: async () => {
            try {
                const res = await adminDashboardService.getAnalyticsStats(params)
                return res?.data
            } catch (err) {
                handleApiError(err)
                throw err
            }
        },
        staleTime: 60 * 1000,
        refetchOnWindowFocus: false
    })
}
