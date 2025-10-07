import { apiClient } from '../lib/api'

const buildQueryString = (params = {}) => {
    const query = new URLSearchParams()
    Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
            query.append(key, String(value))
        }
    })
    const qs = query.toString()
    return qs ? `?${qs}` : ''
}

export const teamService = {
    getAllTeamMembers: async (params = {}) => {
        return apiClient.get(`/admin/team${buildQueryString(params)}`)
    },

    getTeamMemberById: async (memberId) => {
        return apiClient.get(`/admin/team/${memberId}`)
    },

    createTeamMember: async (memberData) => {
        return apiClient.post('/admin/team', memberData)
    },

    updateTeamMember: async (memberId, memberData) => {
        return apiClient.put(`/admin/team/${memberId}`, memberData)
    },

    deleteTeamMember: async (memberId) => {
        return apiClient.delete(`/admin/team/${memberId}`)
    },

    getAllRoles: async () => {
        return apiClient.get('/admin/team/roles')
    },

    getRolePermissions: async (role) => {
        return apiClient.get(`/admin/team/roles/${role}/permissions`)
    }
}