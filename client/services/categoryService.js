import { apiClient } from '@/lib/api'

export const categoryService = {
    getCategories: () => apiClient.get('/categories'),
    getAllCategoriesAdmin: () => apiClient.get('/admin/categories'),
    createCategory: (data) => apiClient.post('/admin/categories', data),
    updateCategory: (id, data) => apiClient.put(`/admin/categories/${id}`, data),
    deleteCategory: (id) => apiClient.delete(`/admin/categories/${id}`),
    reorderCategories: (categories) => apiClient.patch('/admin/categories/reorder', { categories })
}
