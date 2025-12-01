import { useQuery } from '@tanstack/react-query'
import { productService } from '@/services/productService'
import { handleApiError } from '@/lib/api'

// Query Keys
export const productsQueryKeys = {
    all: ['products'],
    lists: () => [...productsQueryKeys.all, 'list'],
    list: (filters) => [...productsQueryKeys.lists(), { filters }],
    details: () => [...productsQueryKeys.all, 'detail'],
    detail: (id) => [...productsQueryKeys.details(), id],
    categories: () => [...productsQueryKeys.all, 'category'],
    category: (category, params) => [...productsQueryKeys.categories(), category, { params }],
    search: () => [...productsQueryKeys.all, 'search'],
    searchQuery: (params) => [...productsQueryKeys.search(), { params }]
}

// Get all products
export const useProducts = (params = {}) => {
    return useQuery({
        queryKey: productsQueryKeys.list(params),
        queryFn: () => productService.getAllProducts(params),
        staleTime: 5 * 60 * 1000, // 5 minutes
        gcTime: 10 * 60 * 1000, // 10 minutes
        retry: (failureCount, error) => {
            if (error?.status >= 400 && error?.status < 500) {
                return false
            }
            return failureCount < 3
        },
        onError: handleApiError
    })
}

// Get products by category
export const useProductsByCategory = (category, params = {}) => {
    return useQuery({
        queryKey: productsQueryKeys.category(category, params),
        queryFn: () => productService.getProductsByCategory(category, params),
        enabled: !!category,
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

// Get product by ID
export const useProduct = (id) => {
    return useQuery({
        queryKey: productsQueryKeys.detail(id),
        queryFn: () => productService.getProductById(id),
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

// Get product by slug
export const useProductBySlug = (slug) => {
    return useQuery({
        queryKey: [...productsQueryKeys.details(), 'slug', slug],
        queryFn: () => productService.getProductBySlug(slug),
        enabled: !!slug,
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

// Search products
export const useSearchProducts = (params = {}) => {
    return useQuery({
        queryKey: productsQueryKeys.searchQuery(params),
        queryFn: () => productService.searchProducts(params),
        enabled: !!(params.q || params.query),
        staleTime: 2 * 60 * 1000, // 2 minutes for search results
        gcTime: 5 * 60 * 1000,
        retry: (failureCount, error) => {
            if (error?.status >= 400 && error?.status < 500) {
                return false
            }
            return failureCount < 3
        },
        onError: handleApiError
    })
}

// Transform frequently bought together product data
const transformFrequentlyBoughtProduct = (apiProduct) => {
    if (!apiProduct) return null

    const defaultVariant = apiProduct.variants?.find((v) => v.isDefault) || apiProduct.variants?.[0]
    const primaryImage = apiProduct.images?.find((img) => img.isPrimary)?.url || apiProduct.images?.[0]?.url

    // Transform variants to include all necessary data
    const variants =
        apiProduct.variants?.map((variant) => ({
            id: variant._id || variant.id,
            size: variant.size,
            price: variant.price?.discounted || variant.price,
            originalPrice: variant.price?.original || variant.price,
            stock: variant.stock,
            sku: variant.sku,
            weight: variant.weight,
            isDefault: variant.isDefault || false,
            slug: variant.slug || ''
        })) || []

    return {
        id: apiProduct._id || apiProduct.id,
        name: apiProduct.name,
        category: apiProduct.category,
        image: primaryImage,
        rating: 4.8, // Default rating since it's not in API response
        reviewCount: 6, // Default review count since it's not in API response
        price: defaultVariant?.price?.discounted || apiProduct.currentPrice || apiProduct.basePrice,
        originalPrice: defaultVariant?.price?.original || apiProduct.basePrice,
        discount: apiProduct.discountPercentage ? `${apiProduct.discountPercentage}% OFF` : null,
        variants: variants,
        sizes: variants.map((v) => v.size),
        defaultSize: defaultVariant?.size || '100g',
        defaultVariantId: defaultVariant?._id || defaultVariant?.id,
        bestseller: apiProduct.badges?.includes('bestseller') || false,
        skinConcerns: apiProduct.skinConcerns || [],
        description: apiProduct.description || {},
        images: apiProduct.images || [],
        slug: apiProduct.slug || ''
    }
}

// Transform API product data to ProductCard format
export const transformProductData = (apiProduct) => {
    if (!apiProduct) return null

    const defaultVariant = apiProduct.variants?.find((v) => v.isDefault) || apiProduct.variants?.[0]
    const primaryImage = apiProduct.images?.find((img) => img.isPrimary)?.url || apiProduct.images?.[0]?.url

    // Transform variants to include all necessary data
    const variants =
        apiProduct.variants?.map((variant) => ({
            id: variant._id || variant.id,
            size: variant.size,
            price: variant.price?.discounted || variant.price,
            originalPrice: variant.price?.original || variant.price,
            stock: variant.stock,
            sku: variant.sku,
            weight: variant.weight,
            isDefault: variant.isDefault || false,
            slug: variant.slug || ''
        })) || []

    return {
        id: apiProduct._id || apiProduct.id,
        badges: apiProduct.badges || [],
        name: apiProduct.name,
        category: apiProduct.category,
        image: primaryImage,
        rating: 4.8, // Default rating since it's not in API response
        reviewCount: 6, // Default review count since it's not in API response
        price: defaultVariant?.price?.discounted || apiProduct.currentPrice || apiProduct.basePrice,
        originalPrice: defaultVariant?.price?.original || apiProduct.basePrice,
        discount: apiProduct.discountPercentage ? `${apiProduct.discountPercentage}% OFF` : null,
        variants: variants,
        sizes: variants.map((v) => v.size),
        defaultSize: defaultVariant?.size || '100g',
        defaultVariantId: defaultVariant?._id || defaultVariant?.id,
        bestseller: apiProduct.badges?.includes('bestseller') || false,
        skinConcerns: apiProduct.skinConcerns || [],
        description: apiProduct.description || {},
        images: apiProduct.images || [],
        slug: apiProduct.slug || '',
        frequentlyBoughtTogether: (apiProduct.frequentlyUsedProducts || [])
            .map((product) => transformFrequentlyBoughtProduct(product))
            .filter(Boolean)
    }
}

