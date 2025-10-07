import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { teamService } from '../services/teamService'
import { handleApiError } from '../lib/api'
import { toast } from 'sonner'

export const teamKeys = {
    root: ['admin', 'team'],
    list: (params) => [...teamKeys.root, 'list', params ?? {}],
    detail: (memberId) => [...teamKeys.root, 'detail', memberId],
    roles: () => [...teamKeys.root, 'roles'],
    rolePermissions: (role) => [...teamKeys.root, 'roles', role, 'permissions']
}

export const useTeamMembers = (params) => {
    return useQuery({
        queryKey: teamKeys.list(params),
        queryFn: async () => {
            try {
                const res = await teamService.getAllTeamMembers(params)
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

export const useTeamMember = (memberId) => {
    return useQuery({
        queryKey: teamKeys.detail(memberId),
        queryFn: async () => {
            if (!memberId) return null
            try {
                const res = await teamService.getTeamMemberById(memberId)
                return res?.data?.teamMember
            } catch (err) {
                handleApiError(err)
                throw err
            }
        },
        enabled: !!memberId,
        refetchOnWindowFocus: false
    })
}

export const useCreateTeamMember = () => {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: async (memberData) => {
            try {
                const res = await teamService.createTeamMember(memberData)
                return res?.data
            } catch (err) {
                handleApiError(err)
                throw err
            }
        },
        onSuccess: (data) => {
            queryClient.invalidateQueries({ queryKey: teamKeys.root })
            toast.success('Team member created successfully!')
        },
        onError: (error) => {
            toast.error(error.message || 'Failed to create team member')
        }
    })
}

export const useUpdateTeamMember = () => {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: async ({ memberId, memberData }) => {
            try {
                const res = await teamService.updateTeamMember(memberId, memberData)
                return res?.data
            } catch (err) {
                handleApiError(err)
                throw err
            }
        },
        onSuccess: (data, variables) => {
            queryClient.invalidateQueries({ queryKey: teamKeys.root })
            queryClient.invalidateQueries({ queryKey: teamKeys.detail(variables.memberId) })
            toast.success('Team member updated successfully!')
        },
        onError: (error) => {
            toast.error(error.message || 'Failed to update team member')
        }
    })
}

export const useDeleteTeamMember = () => {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: async (memberId) => {
            try {
                const res = await teamService.deleteTeamMember(memberId)
                return res?.data
            } catch (err) {
                handleApiError(err)
                throw err
            }
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: teamKeys.root })
            toast.success('Team member deleted successfully!')
        },
        onError: (error) => {
            toast.error(error.message || 'Failed to delete team member')
        }
    })
}

export const useRoles = () => {
    return useQuery({
        queryKey: teamKeys.roles(),
        queryFn: async () => {
            try {
                const res = await teamService.getAllRoles()
                return res?.data?.roles
            } catch (err) {
                handleApiError(err)
                throw err
            }
        },
        staleTime: 5 * 60 * 1000, // 5 minutes
        refetchOnWindowFocus: false
    })
}

export const useRolePermissions = (role) => {
    return useQuery({
        queryKey: teamKeys.rolePermissions(role),
        queryFn: async () => {
            if (!role) return { permissions: [] }
            try {
                const res = await teamService.getRolePermissions(role)
                return res?.data
            } catch (err) {
                handleApiError(err)
                throw err
            }
        },
        enabled: !!role,
        staleTime: 5 * 60 * 1000, // 5 minutes
        refetchOnWindowFocus: false
    })
}

// Hook for toggling team member status
export const useToggleTeamMemberStatus = () => {
    const updateMutation = useUpdateTeamMember()

    return useMutation({
        mutationFn: async ({ memberId, isActive }) => {
            return updateMutation.mutateAsync({
                memberId,
                memberData: { isActive: !isActive }
            })
        },
        onSuccess: (data, variables) => {
            const statusText = variables.isActive ? 'deactivated' : 'activated'
            toast.success(`Team member ${statusText} successfully!`)
        }
    })
}