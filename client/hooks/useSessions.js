'use client'

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { getAdminSessions, markSessionPayment } from '@/services/sessionService'
import { toast } from 'sonner'
import { handleApiError } from '@/lib/api'

export function useAdminSessions(queryParams) {
    return useQuery({
        queryKey: ['adminSessions', queryParams],
        queryFn: async () => {
            try {
                const res = await getAdminSessions(queryParams)
                return res?.data
            } catch (err) {
                handleApiError(err)
                throw err
            }
        },
        keepPreviousData: true
    })
}

export function useMarkSessionPayment() {
    const queryClient = useQueryClient()
    return useMutation({
        mutationFn: markSessionPayment,
        onSuccess: () => {
            toast.success('Payment marked successfully!')
            queryClient.invalidateQueries(['adminSessions'])
        },
        onError: (error) => {
            toast.error(error.response?.data?.message || 'Failed to mark payment.')
        }
    })
}
