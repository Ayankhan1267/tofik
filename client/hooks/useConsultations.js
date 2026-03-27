import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { consultationService } from '../services/consultationService'
import { handleApiError } from '../lib/api'
import { toast } from 'sonner'

export const consultationKeys = {
    root: ['consultations'],
    specialist: {
        root: ['specialist', 'consultations'],
        dashboard: () => [...consultationKeys.specialist.root, 'dashboard'],
        pending: (params) => [...consultationKeys.specialist.root, 'pending', params ?? {}],
        my: (params) => [...consultationKeys.specialist.root, 'my', params ?? {}],
        sessions: (params) => [...consultationKeys.specialist.root, 'sessions', params ?? {}],
        detail: (consultationId) => [...consultationKeys.specialist.root, 'detail', consultationId]
    },
    user: {
        root: ['user', 'consultations'],
        consultations: (params) => [...consultationKeys.user.root, params ?? {}],
        sessions: (params) => [...consultationKeys.user.root, 'sessions', params ?? {}]
    },
    admin: {
        root: ['admin', 'consultations'],
        list: (params) => [...consultationKeys.admin.root, params ?? {}],
        detail: (consultationId) => [...consultationKeys.admin.root, 'detail', consultationId]
    }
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
            toast.error(error.message || 'An unknown error occurred while creating the consultation.')
            console.error('Failed to create consultation:', error)
        }
    })
}

// Get dashboard stats
export const useDashboardStats = () => {
    return useQuery({
        queryKey: consultationKeys.specialist.dashboard(),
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
        queryKey: consultationKeys.specialist.pending(params),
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
        queryKey: consultationKeys.specialist.my(params),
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
        queryKey: consultationKeys.specialist.sessions(params),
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
        queryKey: consultationKeys.specialist.detail(consultationId),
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
            queryClient.invalidateQueries({ queryKey: consultationKeys.specialist.root })
            queryClient.invalidateQueries({ queryKey: consultationKeys.specialist.dashboard() })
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
            queryClient.invalidateQueries({ queryKey: consultationKeys.specialist.root })
            queryClient.invalidateQueries({ queryKey: consultationKeys.specialist.dashboard() })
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
            queryClient.invalidateQueries({
                queryKey: consultationKeys.specialist.detail(variables.skinProfileId)
            })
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
            queryClient.invalidateQueries({
                queryKey: consultationKeys.specialist.detail(variables.skinProfileId)
            })
            // Don't show toast here, handle it in a combined save function
        },
        onError: (error) => {
            toast.error(error.message || 'Failed to update skin routine.')
        }
    })
}

// Mark Skin Profile as Reviewed
export const useMarkSkinProfileReviewed = () => {
    const queryClient = useQueryClient()
    return useMutation({
        mutationFn: async ({ skinProfileId }) => {
            try {
                const res = await consultationService.markSkinProfileReviewed(skinProfileId)
                return res?.data
            } catch (err) {
                handleApiError(err)
                throw err
            }
        },
        onSuccess: (data, variables) => {
            queryClient.invalidateQueries({
                queryKey: consultationKeys.specialist.detail(variables.consultationId)
            })
            toast.success('Marked as specialist reviewed!')
        },
        onError: (error) => {
            toast.error(error.message || 'Failed to mark as reviewed.')
        }
    })
}

// Get user's sessions
export const useUserSessions = (params) => {
    return useQuery({
        queryKey: consultationKeys.user.sessions(params),
        queryFn: async () => {
            try {
                const res = await consultationService.getUserSessions(params)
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

// Get user's consultations
export const useUserConsultations = (params) => {
    return useQuery({
        queryKey: consultationKeys.user.consultations(params),
        queryFn: async () => {
            try {
                const res = await consultationService.getUserConsultations(params)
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

// End a session (specialist only)
export const useEndSession = () => {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: async (sessionId) => {
            try {
                const res = await consultationService.endSession(sessionId)
                return res?.data
            } catch (err) {
                handleApiError(err)
                throw err
            }
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: consultationKeys.specialist.sessions() })
            queryClient.invalidateQueries({ queryKey: consultationKeys.specialist.dashboard() })
            toast.success('Session ended successfully!')
        },
        onError: (error) => {
            toast.error(error.message || 'Failed to end the session.')
        }
    })
}

// Cancel a session (specialist only)
export const useCancelSession = () => {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: async ({ sessionId, reason }) => {
            try {
                const res = await consultationService.cancelSession(sessionId, reason)
                return res?.data
            } catch (err) {
                handleApiError(err)
                throw err
            }
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: consultationKeys.specialist.sessions() })
            queryClient.invalidateQueries({ queryKey: consultationKeys.specialist.dashboard() })
            toast.success('Session cancelled successfully!')
        },
        onError: (error) => {
            toast.error(error.message || 'Failed to cancel the session.')
        }
    })
}

// Get admin consultations
export const useAdminConsultations = (params) => {
    return useQuery({
        queryKey: consultationKeys.admin.list(params),
        queryFn: async () => {
            try {
                const res = await consultationService.getAdminConsultations(params)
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

// Get admin consultation details
export const useAdminConsultationDetails = (consultationId) => {
    return useQuery({
        queryKey: consultationKeys.admin.detail(consultationId),
        queryFn: async () => {
            try {
                const res = await consultationService.getAdminConsultationDetails(consultationId)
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

// Transfer consultation (admin only)
export const useTransferConsultation = () => {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: async ({ consultationId, specialistId }) => {
            try {
                const res = await consultationService.transferConsultation(consultationId, specialistId)
                return res?.data
            } catch (err) {
                handleApiError(err)
                throw err
            }
        },
        onSuccess: (data, variables) => {
            // Invalidate admin consultation list and specific detail
            queryClient.invalidateQueries({ queryKey: consultationKeys.admin.root })
            queryClient.invalidateQueries({ queryKey: consultationKeys.admin.detail(variables.consultationId) })
            toast.success('Consultation transferred successfully!')
        },
        onError: (error) => {
            toast.error(error.message || 'Failed to transfer consultation')
        }
    })
}

