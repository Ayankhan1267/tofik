import { apiClient } from '@/lib/api'

export const blogService = {
    getBlogs: (params = {}) => {
        const searchParams = new URLSearchParams()
        Object.entries(params).forEach(([key, value]) => {
            if (value !== undefined && value !== null && value !== '') {
                searchParams.append(key, value)
            }
        })
        return apiClient.get(`/blogs?${searchParams.toString()}`)
    },

    getBlogBySlug: (slug) => {
        return apiClient.get(`/blogs/${slug}`)
    },

    // Admin
    createBlog: (data) => apiClient.post('/admin/blogs', data),
    updateBlog: (id, data) => apiClient.put(`/admin/blogs/${id}`, data),
    deleteBlog: (id) => apiClient.delete(`/admin/blogs/${id}`),
    getBlogsAdmin: (params = {}) => {
        const searchParams = new URLSearchParams()
        Object.entries(params).forEach(([key, value]) => {
            if (value !== undefined && value !== null && value !== '') {
                searchParams.append(key, value)
            }
        })
        return apiClient.get(`/admin/blogs?${searchParams.toString()}`)
    }
}
