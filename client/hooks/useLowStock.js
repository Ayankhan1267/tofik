import { useQuery } from '@tanstack/react-query'
import { lowStockService } from '@/services/lowStockService'

// Query Keys
const LOW_STOCK_KEYS = {
    all: ['lowStock'],
    alerts: () => [...LOW_STOCK_KEYS.all, 'alerts'],
    alert: (params) => [...LOW_STOCK_KEYS.alerts(), params],
    summary: () => [...LOW_STOCK_KEYS.all, 'summary'],
    summaryWithParams: (params) => [...LOW_STOCK_KEYS.summary(), params]
}

// Hook for Low Stock Alerts
export const useLowStockAlerts = (params = {}) => {
    return useQuery({
        queryKey: LOW_STOCK_KEYS.alert(params),
        queryFn: () => lowStockService.getLowStockAlerts(params),
        select: (data) => data?.data,
        staleTime: 2 * 60 * 1000, // 2 minutes (shorter for inventory data)
        refetchOnWindowFocus: true,
    })
}

// Hook for Stock Summary
export const useStockSummary = (params = {}) => {
    return useQuery({
        queryKey: LOW_STOCK_KEYS.summaryWithParams(params),
        queryFn: () => lowStockService.getStockSummary(params),
        select: (data) => data?.data,
        staleTime: 2 * 60 * 1000, // 2 minutes
        refetchOnWindowFocus: true,
    })
}