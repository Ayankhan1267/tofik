'use client'

import { useState, useMemo, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import { Search, Plus, Filter, MoreHorizontal, Edit, Eye, Trash2, Package, Star, TrendingUp, TrendingDown, Loader2, AlertCircle } from 'lucide-react'
import Link from 'next/link'
import { useAdminProducts, useDeleteProduct, useUpdateProductStatus } from '@/hooks/useAdminProducts'
import { toast } from 'sonner'

export default function ProductsPage() {
    const [searchTerm, setSearchTerm] = useState('')
    const [debouncedSearchTerm, setDebouncedSearchTerm] = useState('')
    const [statusFilter, setStatusFilter] = useState('all')
    const [categoryFilter, setCategoryFilter] = useState('all')
    const [page, setPage] = useState(1)
    const [limit] = useState(20)

    useEffect(() => {
        const handler = setTimeout(() => {
            setDebouncedSearchTerm(searchTerm)
            setPage(1) // Reset to first page on new search
        }, 300)

        return () => {
            clearTimeout(handler)
        }
    }, [searchTerm])

    // Build query parameters
    const queryParams = useMemo(() => {
        const params = { page, limit }
        if (debouncedSearchTerm) params.search = debouncedSearchTerm
        if (statusFilter !== 'all') params.status = statusFilter
        if (categoryFilter !== 'all') params.category = categoryFilter
        return params
    }, [debouncedSearchTerm, statusFilter, categoryFilter, page, limit])

    // Fetch products using the hook
    const { data: productsData, isLoading, isError, error, refetch } = useAdminProducts(queryParams)

    // Delete product mutation
    const deleteProductMutation = useDeleteProduct()

    // Update product status mutation
    const updateStatusMutation = useUpdateProductStatus()

    const products = productsData?.data?.products || []
    const pagination = productsData?.data?.pagination || {}

    // Handle product deletion
    const handleDeleteProduct = async (productId, productName) => {
        if (window.confirm(`Are you sure you want to delete "${productName}"? This action cannot be undone.`)) {
            try {
                await deleteProductMutation.mutateAsync(productId)
                refetch() // Refresh the list
            } catch (error) {
                console.error('Error deleting product:', error)
            }
        }
    }

    // Handle status toggle
    const handleStatusToggle = async (productId, currentStatus) => {
        const newStatus = currentStatus === 'active' ? 'inactive' : 'active'
        try {
            await updateStatusMutation.mutateAsync({ id: productId, status: newStatus })
            refetch() // Refresh the list
        } catch (error) {
            console.error('Error updating product status:', error)
        }
    }

    const getStatusBadge = (status) => {
        switch (status) {
            case 'active':
                return <Badge className="bg-green-100 text-green-700">Active</Badge>
            case 'draft':
                return <Badge className="bg-yellow-100 text-yellow-700">Draft</Badge>
            case 'inactive':
                return <Badge className="bg-red-100 text-red-700">Inactive</Badge>
            default:
                return <Badge variant="secondary">{status}</Badge>
        }
    }

    const getDiscountedPrice = (basePrice, discountPercentage) => {
        return Math.round(basePrice - (basePrice * discountPercentage) / 100)
    }

    const getStockCount = (variants) => {
        if (!variants || !Array.isArray(variants)) return 0
        return variants.reduce((total, variant) => total + (parseInt(variant.stock) || 0), 0)
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">Products</h1>
                    <p className="text-gray-600 mt-2">Manage your product catalog</p>
                </div>
                <Button
                    asChild
                    className="bg-teal-600 hover:bg-teal-700">
                    <Link href="/admin/products/add">
                        <Plus className="w-4 h-4 mr-2" />
                        Add Product
                    </Link>
                </Button>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <Card>
                    <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-600">Total Products</p>
                                <p className="text-2xl font-bold text-gray-900">{pagination.totalItems || 0}</p>
                            </div>
                            <Package className="h-8 w-8 text-teal-600" />
                        </div>
                    </CardContent>
                </Card>
                <Card>
                    <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-600">Active Products</p>
                                <p className="text-2xl font-bold text-gray-900">{products.filter((p) => p.status === 'active').length}</p>
                            </div>
                            <TrendingUp className="h-8 w-8 text-green-600" />
                        </div>
                    </CardContent>
                </Card>
                <Card>
                    <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-600">Low Stock</p>
                                <p className="text-2xl font-bold text-gray-900">{products.filter((p) => getStockCount(p.variants) < 10).length}</p>
                            </div>
                            <TrendingDown className="h-8 w-8 text-yellow-600" />
                        </div>
                    </CardContent>
                </Card>
                <Card>
                    <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-600">Current Page</p>
                                <p className="text-2xl font-bold text-gray-900">{pagination.current || 1}</p>
                            </div>
                            <Star className="h-8 w-8 text-yellow-500" />
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Filters and Search */}
            <Card>
                <CardHeader>
                    <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
                        <div className="relative flex-1 max-w-sm">
                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                            <Input
                                placeholder="Search products..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="pl-10"
                            />
                        </div>
                        <div className="flex gap-2">
                            <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                    <Button variant="outline">
                                        <Filter className="w-4 h-4 mr-2" />
                                        Status: {statusFilter === 'all' ? 'All' : statusFilter}
                                    </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent>
                                    <DropdownMenuItem onClick={() => setStatusFilter('all')}>All Status</DropdownMenuItem>
                                    <DropdownMenuItem onClick={() => setStatusFilter('active')}>Active</DropdownMenuItem>
                                    <DropdownMenuItem onClick={() => setStatusFilter('draft')}>Draft</DropdownMenuItem>
                                    <DropdownMenuItem onClick={() => setStatusFilter('inactive')}>Inactive</DropdownMenuItem>
                                </DropdownMenuContent>
                            </DropdownMenu>

                            <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                    <Button variant="outline">
                                        <Filter className="w-4 h-4 mr-2" />
                                        Category: {categoryFilter === 'all' ? 'All' : categoryFilter}
                                    </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent>
                                    <DropdownMenuItem onClick={() => setCategoryFilter('all')}>All Categories</DropdownMenuItem>
                                    <DropdownMenuItem onClick={() => setCategoryFilter('face-oil')}>Face Oil</DropdownMenuItem>
                                    <DropdownMenuItem onClick={() => setCategoryFilter('serum')}>Serum</DropdownMenuItem>
                                    <DropdownMenuItem onClick={() => setCategoryFilter('cleanser')}>Cleanser</DropdownMenuItem>
                                    <DropdownMenuItem onClick={() => setCategoryFilter('moisturizer')}>Moisturizer</DropdownMenuItem>
                                </DropdownMenuContent>
                            </DropdownMenu>
                        </div>
                    </div>
                </CardHeader>
                <CardContent>
                    {isLoading ? (
                        <div className="flex items-center justify-center py-12">
                            <Loader2 className="h-8 w-8 animate-spin text-teal-600" />
                            <span className="ml-2 text-gray-600">Loading products...</span>
                        </div>
                    ) : isError ? (
                        <div className="flex items-center justify-center py-12">
                            <div className="text-center">
                                <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
                                <h3 className="text-lg font-medium text-gray-900 mb-2">Error Loading Products</h3>
                                <p className="text-gray-600 mb-4">{error?.message || 'Something went wrong'}</p>
                                <Button onClick={() => refetch()}>Try Again</Button>
                            </div>
                        </div>
                    ) : (
                        <>
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Product</TableHead>
                                        <TableHead>Category</TableHead>
                                        <TableHead>Price</TableHead>
                                        <TableHead>Stock</TableHead>
                                        <TableHead>Status</TableHead>
                                        <TableHead className="text-right">Actions</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {products.map((product) => {
                                        const totalStock = getStockCount(product.variants)
                                        const defaultVariant = product.variants?.find((v) => v.isDefault) || product.variants?.[0]

                                        return (
                                            <TableRow key={product._id || product.id}>
                                                <TableCell>
                                                    <div className="flex items-center gap-3">
                                                        <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center overflow-hidden">
                                                            {product.images?.[0]?.url ? (
                                                                <img
                                                                    src={product.images[0].url}
                                                                    alt={product.images[0].alt || product.name}
                                                                    className="w-full h-full object-cover"
                                                                />
                                                            ) : (
                                                                <Package className="w-6 h-6 text-gray-400" />
                                                            )}
                                                        </div>
                                                        <div>
                                                            <Link
                                                                href={`/admin/products/edit/${product._id || product.id}`}
                                                                className="font-medium text-gray-900 hover:text-teal-600">
                                                                {product.name}
                                                            </Link>
                                                            <div className="flex gap-1 mt-1">
                                                                {product.badges?.map((badge) => (
                                                                    <Badge
                                                                        key={badge}
                                                                        variant="secondary"
                                                                        className="text-xs">
                                                                        {badge}
                                                                    </Badge>
                                                                ))}
                                                            </div>
                                                        </div>
                                                    </div>
                                                </TableCell>
                                                <TableCell>
                                                    <div>
                                                        <p className="font-medium capitalize">{product.category}</p>
                                                        <p className="text-sm text-gray-500 capitalize">{product.subcategory}</p>
                                                    </div>
                                                </TableCell>
                                                <TableCell>
                                                    <div>
                                                        <p className="font-medium">
                                                            ₹
                                                            {defaultVariant?.price?.discounted ||
                                                                getDiscountedPrice(product.basePrice, product.discountPercentage || 0)}
                                                        </p>
                                                        {(product.discountPercentage > 0 ||
                                                            defaultVariant?.price?.original !== defaultVariant?.price?.discounted) && (
                                                            <p className="text-sm text-gray-500 line-through">
                                                                ₹{defaultVariant?.price?.original || product.basePrice}
                                                            </p>
                                                        )}
                                                    </div>
                                                </TableCell>
                                                <TableCell>
                                                    <div className="flex items-center gap-2">
                                                        <span className={totalStock < 10 ? 'text-red-600 font-medium' : 'text-gray-900'}>
                                                            {totalStock}
                                                        </span>
                                                        {totalStock < 10 && (
                                                            <Badge
                                                                variant="destructive"
                                                                className="text-xs">
                                                                Low
                                                            </Badge>
                                                        )}
                                                    </div>
                                                </TableCell>
                                                <TableCell>{getStatusBadge(product.status)}</TableCell>
                                                <TableCell className="text-right">
                                                    <DropdownMenu>
                                                        <DropdownMenuTrigger asChild>
                                                            <Button
                                                                variant="ghost"
                                                                size="sm"
                                                                disabled={deleteProductMutation.isPending || updateStatusMutation.isPending}>
                                                                <MoreHorizontal className="w-4 h-4" />
                                                            </Button>
                                                        </DropdownMenuTrigger>
                                                        <DropdownMenuContent align="end">
                                                            <DropdownMenuLabel>Actions</DropdownMenuLabel>
                                                            <DropdownMenuSeparator />
                                                            <DropdownMenuItem asChild>
                                                                <Link href={`/products/${product.slug || product._id}`}>
                                                                    <Eye className="w-4 h-4 mr-2" />
                                                                    View Product
                                                                </Link>
                                                            </DropdownMenuItem>
                                                            <DropdownMenuItem asChild>
                                                                <Link href={`/admin/products/edit/${product._id || product.id}`}>
                                                                    <Edit className="w-4 h-4 mr-2" />
                                                                    Edit Product
                                                                </Link>
                                                            </DropdownMenuItem>
                                                            <DropdownMenuItem
                                                                onClick={() => handleStatusToggle(product._id || product.id, product.status)}
                                                                disabled={updateStatusMutation.isPending}>
                                                                <Eye className="w-4 h-4 mr-2" />
                                                                {product.status === 'active' ? 'Deactivate' : 'Activate'}
                                                            </DropdownMenuItem>
                                                            <DropdownMenuSeparator />
                                                            <DropdownMenuItem
                                                                className="text-red-600"
                                                                onClick={() => handleDeleteProduct(product._id || product.id, product.name)}
                                                                disabled={deleteProductMutation.isPending}>
                                                                <Trash2 className="w-4 h-4 mr-2" />
                                                                Delete Product
                                                            </DropdownMenuItem>
                                                        </DropdownMenuContent>
                                                    </DropdownMenu>
                                                </TableCell>
                                            </TableRow>
                                        )
                                    })}
                                </TableBody>
                            </Table>

                            {products.length === 0 && (
                                <div className="text-center py-12">
                                    <Package className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                                    <h3 className="text-lg font-medium text-gray-900 mb-2">No products found</h3>
                                    <p className="text-gray-500 mb-4">
                                        {searchTerm || statusFilter !== 'all' || categoryFilter !== 'all'
                                            ? 'Try adjusting your search or filters'
                                            : 'Get started by adding your first product'}
                                    </p>
                                    <Button
                                        asChild
                                        className="bg-teal-600 hover:bg-teal-700">
                                        <Link href="/admin/products/add">
                                            <Plus className="w-4 h-4 mr-2" />
                                            Add Product
                                        </Link>
                                    </Button>
                                </div>
                            )}

                            {/* Pagination */}
                            {pagination.total > 1 && (
                                <div className="flex items-center justify-between pt-4">
                                    <div className="text-sm text-gray-700">
                                        Showing {(pagination.current - 1) * limit + 1} to{' '}
                                        {Math.min(pagination.current * limit, pagination.totalItems)} of {pagination.totalItems} products
                                    </div>
                                    <div className="flex gap-2">
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() => setPage(page - 1)}
                                            disabled={page <= 1 || isLoading}>
                                            Previous
                                        </Button>
                                        <span className="flex items-center px-3 py-1 text-sm">
                                            Page {pagination.current} of {pagination.total}
                                        </span>
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() => setPage(page + 1)}
                                            disabled={page >= pagination.total || isLoading}>
                                            Next
                                        </Button>
                                    </div>
                                </div>
                            )}
                        </>
                    )}
                </CardContent>
            </Card>
        </div>
    )
}

