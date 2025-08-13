import { useQuery } from '@tanstack/react-query'
import { adminCustomerService } from '../services/adminCustomerService'
import { handleApiError } from '../lib/api'

export const adminCustomerKeys = {
    root: ['admin', 'customers'],
    list: (params) => [...adminCustomerKeys.root, 'list', params ?? {}],
    detail: (userId) => [...adminCustomerKeys.root, 'detail', userId],
    orders: (userId, params) => [...adminCustomerKeys.root, 'orders', userId, params ?? {}],
    reviews: (userId, params) => [...adminCustomerKeys.root, 'reviews', userId, params ?? {}]
}

export const useCustomers = (params) => {
    return useQuery({
        queryKey: adminCustomerKeys.list(params),
        queryFn: async () => {
            try {
                const res = await adminCustomerService.getCustomers(params)
                return res?.data
            } catch (err) {
                handleApiError(err)
                throw err
            }
        },
        keepPreviousData: true,
        refetchOnWindowFocus: false
    })
}

export const useCustomerDetails = (userId) => {
    return useQuery({
        queryKey: adminCustomerKeys.detail(userId),
        queryFn: async () => {
            if (!userId) return null
            try {
                const res = await adminCustomerService.getCustomerDetails(userId)
                return res?.data
            } catch (err) {
                handleApiError(err)
                throw err
            }
        },
        enabled: !!userId,
        refetchOnWindowFocus: false
    })
}

export const useCustomerOrders = (userId, params) => {
    return useQuery({
        queryKey: adminCustomerKeys.orders(userId, params),
        queryFn: async () => {
            if (!userId) return { orders: [], pagination: {} }
            try {
                const res = await adminCustomerService.getCustomerOrders(userId, params)
                return res?.data
            } catch (err) {
                handleApiError(err)
                throw err
            }
        },
        enabled: !!userId,
        keepPreviousData: true,
        refetchOnWindowFocus: false
    })
}

export const useCustomerReviews = (userId, params) => {
    return useQuery({
        queryKey: adminCustomerKeys.reviews(userId, params),
        queryFn: async () => {
            if (!userId) return { reviews: [], pagination: {} }
            try {
                const res = await adminCustomerService.getCustomerReviews(userId, params)
                return res?.data
            } catch (err) {
                handleApiError(err)
                throw err
            }
        },
        enabled: !!userId,
        keepPreviousData: true,
        refetchOnWindowFocus: false
    })
}
