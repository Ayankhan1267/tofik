import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { adminProductService } from '@/services/productService'
import { handleApiError } from '@/lib/api'
import { toast } from 'sonner'

// Query Keys
export const adminProductsQueryKeys = {
    all: ['admin', 'products'],
    lists: () => [...adminProductsQueryKeys.all, 'list'],
    list: (filters) => [...adminProductsQueryKeys.lists(), { filters }],
    details: () => [...adminProductsQueryKeys.all, 'detail'],
    detail: (id) => [...adminProductsQueryKeys.details(), id],
    analytics: () => [...adminProductsQueryKeys.all, 'analytics']
}

// Get all products (admin)
export const useAdminProducts = (params = {}) => {
    return useQuery({
        queryKey: adminProductsQueryKeys.list(params),
        queryFn: () => adminProductService.getAllProducts(params),
        staleTime: 5 * 60 * 1000, // 5 minutes
        gcTime: 10 * 60 * 1000, // 10 minutes
        retry: (failureCount, error) => {
            // Don't retry on 4xx errors
            if (error?.status >= 400 && error?.status < 500) {
                return false
            }
            return failureCount < 3
        },
        onError: handleApiError
    })
}

// Get product by ID (admin)
export const useAdminProduct = (id) => {
    return useQuery({
        queryKey: adminProductsQueryKeys.detail(id),
        queryFn: () => adminProductService.getProductById(id),
        enabled: !!id,
        staleTime: 5 * 60 * 1000,
        gcTime: 10 * 60 * 1000,
        retry: (failureCount, error) => {
            if (error?.status >= 400 && error?.status < 500) {
                return false
            }
            return failureCount < 3
        },
        onError: handleApiError
    })
}

// Create product
export const useCreateProduct = () => {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: (productData) => adminProductService.createProduct(productData),
        onSuccess: (data) => {
            // Invalidate and refetch
            queryClient.invalidateQueries({ queryKey: adminProductsQueryKeys.lists() })
            queryClient.invalidateQueries({ queryKey: adminProductsQueryKeys.analytics() })
            toast.success('Product created successfully!')
        },
        onError: (error) => {
            handleApiError(error)
            console.error('Create product error:', error)
        }
    })
}

// Update product
export const useUpdateProduct = () => {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: ({ id, productData }) => adminProductService.updateProduct(id, productData),
        onSuccess: (data, variables) => {
            // Update the product in cache
            queryClient.setQueryData(adminProductsQueryKeys.detail(variables.id), data)
            // Invalidate lists to ensure consistency
            queryClient.invalidateQueries({ queryKey: adminProductsQueryKeys.lists() })
            toast.success('Product updated successfully!')
        },
        onError: (error) => {
            handleApiError(error)
            console.error('Update product error:', error)
        }
    })
}

// Update product status
export const useUpdateProductStatus = () => {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: ({ id, status }) => adminProductService.updateProductStatus(id, status),
        onSuccess: (data, variables) => {
            // Invalidate queries to refetch updated data
            queryClient.invalidateQueries({ queryKey: adminProductsQueryKeys.lists() })
            queryClient.invalidateQueries({ queryKey: adminProductsQueryKeys.detail(variables.id) })
            toast.success(`Product status updated to ${variables.status}`)
        },
        onError: (error) => {
            handleApiError(error)
            console.error('Update product status error:', error)
        }
    })
}

// Update product stock
export const useUpdateProductStock = () => {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: ({ id, variantId, stock }) => adminProductService.updateProductStock(id, variantId, stock),
        onSuccess: (data, variables) => {
            queryClient.invalidateQueries({ queryKey: adminProductsQueryKeys.lists() })
            queryClient.invalidateQueries({ queryKey: adminProductsQueryKeys.detail(variables.id) })
            toast.success('Product stock updated successfully!')
        },
        onError: (error) => {
            handleApiError(error)
            console.error('Update product stock error:', error)
        }
    })
}

// Bulk update products
export const useBulkUpdateProducts = () => {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: ({ productIds, updates }) => adminProductService.bulkUpdateProducts(productIds, updates),
        onSuccess: (data, variables) => {
            queryClient.invalidateQueries({ queryKey: adminProductsQueryKeys.lists() })
            toast.success(`Successfully updated ${variables.productIds.length} products`)
        },
        onError: (error) => {
            handleApiError(error)
            console.error('Bulk update products error:', error)
        }
    })
}

// Delete product
export const useDeleteProduct = () => {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: (id) => adminProductService.deleteProduct(id),
        onSuccess: (data, variables) => {
            // Remove from cache
            queryClient.removeQueries({ queryKey: adminProductsQueryKeys.detail(variables) })
            queryClient.invalidateQueries({ queryKey: adminProductsQueryKeys.lists() })
            queryClient.invalidateQueries({ queryKey: adminProductsQueryKeys.analytics() })
            toast.success('Product deleted successfully!')
        },
        onError: (error) => {
            handleApiError(error)
            console.error('Delete product error:', error)
        }
    })
}

// Get product analytics
export const useProductAnalytics = () => {
    return useQuery({
        queryKey: adminProductsQueryKeys.analytics(),
        queryFn: () => adminProductService.getProductAnalytics(),
        staleTime: 10 * 60 * 1000, // 10 minutes
        gcTime: 30 * 60 * 1000, // 30 minutes
        retry: (failureCount, error) => {
            if (error?.status >= 400 && error?.status < 500) {
                return false
            }
            return failureCount < 3
        },
        onError: handleApiError
    })
}
