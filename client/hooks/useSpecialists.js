import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { specialistService } from '../services/specialistService'
import { handleApiError } from '../lib/api'
import { toast } from 'sonner'

export const specialistKeys = {
    root: ['admin', 'specialists'],
    list: (params) => [...specialistKeys.root, 'list', params ?? {}],
    detail: (specialistId) => [...specialistKeys.root, 'detail', specialistId]
}

export const useSpecialists = (params) => {
    return useQuery({
        queryKey: specialistKeys.list(params),
        queryFn: async () => {
            try {
                const res = await specialistService.getAllSpecialists(params)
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

export const useSpecialist = (specialistId) => {
    return useQuery({
        queryKey: specialistKeys.detail(specialistId),
        queryFn: async () => {
            if (!specialistId) return null
            try {
                const res = await specialistService.getSpecialistById(specialistId)
                return res?.data
            } catch (err) {
                handleApiError(err)
                throw err
            }
        },
        enabled: !!specialistId,
        refetchOnWindowFocus: false
    })
}

export const useCreateSpecialist = () => {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: async (specialistData) => {
            try {
                const res = await specialistService.createSpecialist(specialistData)
                return res?.data
            } catch (err) {
                handleApiError(err)
                throw err
            }
        },
        onSuccess: (data) => {
            queryClient.invalidateQueries({ queryKey: specialistKeys.root })
            toast.success('Specialist created successfully!')
        },
        onError: (error) => {
            toast.error(error.message || 'Failed to create specialist')
        }
    })
}

export const useUpdateSpecialist = () => {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: async ({ specialistId, specialistData }) => {
            try {
                const res = await specialistService.updateSpecialist(specialistId, specialistData)
                return res?.data
            } catch (err) {
                handleApiError(err)
                throw err
            }
        },
        onSuccess: (data, variables) => {
            queryClient.invalidateQueries({ queryKey: specialistKeys.root })
            queryClient.invalidateQueries({ queryKey: specialistKeys.detail(variables.specialistId) })
            toast.success('Specialist updated successfully!')
        },
        onError: (error) => {
            toast.error(error.message || 'Failed to update specialist')
        }
    })
}

export const useDeleteSpecialist = () => {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: async (specialistId) => {
            try {
                const res = await specialistService.deleteSpecialist(specialistId)
                return res?.data
            } catch (err) {
                handleApiError(err)
                throw err
            }
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: specialistKeys.root })
            toast.success('Specialist deleted successfully!')
        },
        onError: (error) => {
            toast.error(error.message || 'Failed to delete specialist')
        }
    })
}

export const useSpecialistStats = () => {
    return useQuery({
        queryKey: [...specialistKeys.root, 'stats'],
        queryFn: async () => {
            try {
                const res = await specialistService.getSpecialistStats()
                return res?.data
            } catch (err) {
                handleApiError(err)
                throw err
            }
        },
        refetchOnWindowFocus: false
    })
}

export const useToggleSpecialistStatus = () => {
    const updateMutation = useUpdateSpecialist()

    return useMutation({
        mutationFn: async ({ specialistId, isActive }) => {
            return updateMutation.mutateAsync({
                specialistId,
                specialistData: { isActive: !isActive }
            })
        },
        onSuccess: (data, variables) => {
            const statusText = variables.isActive ? 'deactivated' : 'activated'
            toast.success(`Specialist ${statusText} successfully!`)
        }
    })
}
