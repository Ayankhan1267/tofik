import { apiClient } from '@/lib/api'

// Public Product Services
export const productService = {
    // Get all products with filters
    getAllProducts: (params = {}) => {
        const searchParams = new URLSearchParams()
        Object.entries(params).forEach(([key, value]) => {
            if (value !== undefined && value !== null && value !== '') {
                searchParams.append(key, value)
            }
        })
        return apiClient.get(`/products?${searchParams.toString()}`)
    },

    // Get product by slug
    getProductBySlug: (slug) => {
        return apiClient.get(`/products/slug/${slug}`)
    },

    // Get product by ID
    getProductById: (id) => {
        return apiClient.get(`/products/${id}`)
    },

    // Search products
    searchProducts: (params = {}) => {
        const searchParams = new URLSearchParams()
        Object.entries(params).forEach(([key, value]) => {
            if (value !== undefined && value !== null && value !== '') {
                searchParams.append(key, value)
            }
        })
        return apiClient.get(`/products/search?${searchParams.toString()}`)
    },

    // Get products by category
    getProductsByCategory: (category, params = {}) => {
        const searchParams = new URLSearchParams()
        Object.entries(params).forEach(([key, value]) => {
            if (value !== undefined && value !== null && value !== '') {
                searchParams.append(key, value)
            }
        })
        return apiClient.get(`/products/category/${category}?${searchParams.toString()}`)
    }
}

// Admin Product Services
export const adminProductService = {
    // Get all products (admin)
    getAllProducts: (params = {}) => {
        const searchParams = new URLSearchParams()
        Object.entries(params).forEach(([key, value]) => {
            if (value !== undefined && value !== null && value !== '') {
                searchParams.append(key, value)
            }
        })
        return apiClient.get(`/admin/products?${searchParams.toString()}`)
    },

    // Get product by ID (admin)
    getProductById: (id) => {
        return apiClient.get(`/admin/products/${id}`)
    },

    // Create new product
    createProduct: (productData) => {
        return apiClient.post('/admin/products', productData)
    },

    // Update product
    updateProduct: (id, productData) => {
        return apiClient.put(`/admin/products/${id}`, productData)
    },

    // Update product status
    updateProductStatus: (id, status) => {
        return apiClient.patch(`/admin/products/${id}/status`, { status })
    },

    // Update product stock
    updateProductStock: (id, variantId, stock) => {
        return apiClient.patch(`/admin/products/${id}/stock`, { variantId, stock })
    },

    // Bulk update products
    bulkUpdateProducts: (productIds, updates) => {
        return apiClient.patch('/admin/products/bulk-update', { productIds, updates })
    },

    // Get product analytics
    getProductAnalytics: () => {
        return apiClient.get('/admin/products/analytics')
    },

    // Delete product
    deleteProduct: (id) => {
        return apiClient.delete(`/admin/products/${id}`)
    }
}
