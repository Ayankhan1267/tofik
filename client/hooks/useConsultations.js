import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { consultationService } from '../services/consultationService'
import { handleApiError } from '../lib/api'
import { toast } from 'sonner'

export const consultationKeys = {
    root: ['specialist', 'consultations'],
    dashboard: () => [...consultationKeys.root, 'dashboard'],
    pending: (params) => [...consultationKeys.root, 'pending', params ?? {}],
    my: (params) => [...consultationKeys.root, 'my', params ?? {}],
    sessions: (params) => [...consultationKeys.root, 'sessions', params ?? {}],
    detail: (consultationId) => [...consultationKeys.root, 'detail', consultationId]
}

// Create a new consultation (user-facing)
export const useCreateConsultation = () => {
    return useMutation({
        mutationFn: async (data) => {
            // Let useMutation's onError handle the error
            const res = await consultationService.createConsultation(data)
            return res?.data
        },
        onError: (error) => {
            // Custom error handling to show the full message
            toast.error(error.message || 'An unknown error occurred while creating the consultation.');
            console.error('Failed to create consultation:', error);
        }
    })
}

// Get dashboard stats
export const useDashboardStats = () => {
    return useQuery({
        queryKey: consultationKeys.dashboard(),
        queryFn: async () => {
            try {
                const res = await consultationService.getDashboardStats()
                return res?.data
            } catch (err) {
                handleApiError(err)
                throw err
            }
        },
        refetchOnWindowFocus: false
    })
}

// Get pending consultations
export const usePendingConsultations = (params) => {
    return useQuery({
        queryKey: consultationKeys.pending(params),
        queryFn: async () => {
            try {
                const res = await consultationService.getPendingConsultations(params)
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

// Get my consultations
export const useMyConsultations = (params) => {
    return useQuery({
        queryKey: consultationKeys.my(params),
        queryFn: async () => {
            try {
                const res = await consultationService.getMyConsultations(params)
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

// Get specialist sessions
export const useSpecialistSessions = (params) => {
    return useQuery({
        queryKey: consultationKeys.sessions(params),
        queryFn: async () => {
            try {
                const res = await consultationService.getSpecialistSessions(params)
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

// Get consultation details
export const useConsultationDetails = (consultationId) => {
    return useQuery({
        queryKey: consultationKeys.detail(consultationId),
        queryFn: async () => {
            try {
                const res = await consultationService.getConsultationDetails(consultationId)
                return res?.data
            } catch (err) {
                handleApiError(err)
                throw err
            }
        },
        enabled: !!consultationId,
        refetchOnWindowFocus: false
    })
}

// Accept consultation
export const useAcceptConsultation = () => {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: async (consultationId) => {
            try {
                const res = await consultationService.acceptConsultation(consultationId)
                return res?.data
            } catch (err) {
                handleApiError(err)
                throw err
            }
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: consultationKeys.root })
            queryClient.invalidateQueries({ queryKey: consultationKeys.dashboard() })
            toast.success('Consultation accepted successfully!')
        },
        onError: (error) => {
            toast.error(error.message || 'Failed to accept consultation')
        }
    })
}

// Reject consultation
export const useRejectConsultation = () => {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: async ({ consultationId, reason }) => {
            try {
                const res = await consultationService.rejectConsultation(consultationId, reason)
                return res?.data
            } catch (err) {
                handleApiError(err)
                throw err
            }
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: consultationKeys.root })
            queryClient.invalidateQueries({ queryKey: consultationKeys.dashboard() })
            toast.success('Consultation rejected successfully!')
        },
        onError: (error) => {
            toast.error(error.message || 'Failed to reject consultation')
        }
    })
}

// Update Skin Profile Data
export const useUpdateSkinProfileData = () => {
    const queryClient = useQueryClient()
    return useMutation({
        mutationFn: async ({ skinProfileId, data }) => {
            try {
                const res = await consultationService.updateSkinProfileData(skinProfileId, data)
                return res?.data
            } catch (err) {
                handleApiError(err)
                throw err
            }
        },
        onSuccess: (data, variables) => {
            queryClient.invalidateQueries({ queryKey: consultationKeys.detail(variables.skinProfileId) })
            // Don't show toast here, handle it in a combined save function
        },
        onError: (error) => {
            toast.error(error.message || 'Failed to update skin details.')
        }
    })
}

// Update Skin Profile Routine
export const useUpdateSkinProfileRoutine = () => {
    const queryClient = useQueryClient()
    return useMutation({
        mutationFn: async ({ skinProfileId, routineData }) => {
            try {
                const res = await consultationService.updateSkinProfileRoutine(skinProfileId, routineData)
                return res?.data
            } catch (err) {
                handleApiError(err)
                throw err
            }
        },
        onSuccess: (data, variables) => {
            queryClient.invalidateQueries({ queryKey: consultationKeys.detail(variables.skinProfileId) })
            // Don't show toast here, handle it in a combined save function
        },
        onError: (error) => {
            toast.error(error.message || 'Failed to update skin routine.')
        }
    })
}
