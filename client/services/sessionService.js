import { apiClient } from "@/lib/api"

export const getAdminSessions = async (params = {}) => {
    const queryString = new URLSearchParams()
    Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
            queryString.append(key, String(value))
        }
    })
    const qs = queryString.toString()
    const responseData = await apiClient.get(`/admin/sessions${qs ? `?${qs}` : ''}`)
    return responseData
}

export const markSessionPayment = async ({ sessionId, payload }) => {
    const responseData = await apiClient.patch(`/admin/sessions/${sessionId}/mark-payment`, payload)
    return responseData
}
