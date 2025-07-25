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
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle
} from '@/components/ui/alert-dialog'
import { Search, Plus, Filter, MoreHorizontal, Edit, Eye, Trash2, Package, Star, TrendingUp, TrendingDown, Loader2, AlertCircle } from 'lucide-react'
import Link from 'next/link'
import { useAdminProducts, useDeleteProduct, useUpdateProductStatus } from '@/hooks/useAdminProducts'
import { toast } from 'sonner'
import { EProductStatus } from '@/lib/validators/product-validator'

export default function ProductsPage() {
    const [searchTerm, setSearchTerm] = useState('')
    const [debouncedSearchTerm, setDebouncedSearchTerm] = useState('')
    const [statusFilter, setStatusFilter] = useState('all')
    const [categoryFilter, setCategoryFilter] = useState('all')
    const [page, setPage] = useState(1)
    const [limit] = useState(20)
    const [productToDelete, setProductToDelete] = useState(null)

    useEffect(() => {
        const handler = setTimeout(() => {
            setDebouncedSearchTerm(searchTerm)
            setPage(1) // Reset to first page on new search
        }, 300)

        return () => {
            clearTimeout(handler)
        }
    }, [searchTerm])

    const queryParams = useMemo(() => {
        const params = { page, limit }
        if (debouncedSearchTerm) params.search = debouncedSearchTerm
        if (statusFilter !== 'all') params.status = statusFilter
        if (categoryFilter !== 'all') params.category = categoryFilter
        return params
    }, [debouncedSearchTerm, statusFilter, categoryFilter, page, limit])

    const { data: productsData, isLoading, isError, error, refetch } = useAdminProducts(queryParams)
    const deleteProductMutation = useDeleteProduct()
    const updateStatusMutation = useUpdateProductStatus()

    const products = productsData?.data?.products || []
    const pagination = productsData?.data?.pagination || {}

    const confirmDelete = async () => {
        if (productToDelete) {
            try {
                await deleteProductMutation.mutateAsync(productToDelete._id)
                setProductToDelete(null)
            } catch (error) {
                console.error('Error deleting product:', error)
            }
        }
    }

    const handleStatusUpdate = async (productId, newStatus) => {
        try {
            await updateStatusMutation.mutateAsync({ id: productId, status: newStatus })
            toast.success(`Product status updated to ${newStatus}`)
        } catch (error) {
            console.error('Error updating product status:', error)
            toast.error('Failed to update status')
        }
    }

    const getStatusBadge = (status) => {
        switch (status) {
            case 'active':
                return <Badge className="bg-green-100 text-green-700 hover:bg-green-200">Active</Badge>
            case 'draft':
                return <Badge className="bg-yellow-100 text-yellow-700 hover:bg-yellow-200">Draft</Badge>
            case 'inactive':
                return <Badge className="bg-red-100 text-red-700 hover:bg-red-200">Inactive</Badge>
            case 'discontinued':
                return (
                    <Badge
                        variant="secondary"
                        className="bg-gray-200 text-gray-700">
                        Discontinued
                    </Badge>
                )
            case 'coming-soon':
                return (
                    <Badge
                        variant="secondary"
                        className="bg-blue-100 text-blue-700">
                        Coming Soon
                    </Badge>
                )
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
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Products</h1>
                    <p className="text-muted-foreground">Manage your product catalog</p>
                </div>
                <Button asChild>
                    <Link href="/admin/products/add">
                        <Plus className="w-4 h-4 mr-2" />
                        Add Product
                    </Link>
                </Button>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total Products</CardTitle>
                        <Package className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{pagination.totalItems || 0}</div>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Active Products</CardTitle>
                        <TrendingUp className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{products.filter((p) => p.status === 'active').length}</div>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Low Stock</CardTitle>
                        <TrendingDown className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{products.filter((p) => getStockCount(p.variants) < 10).length}</div>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Current Page</CardTitle>
                        <Star className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{pagination.current || 1}</div>
                    </CardContent>
                </Card>
            </div>

            {/* Filters and Search */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Filter className="h-5 w-5" />
                        Filters & Search
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                        <div className="space-y-2">
                            <label className="text-sm font-medium">Search</label>
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                                <Input
                                    placeholder="Search products..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="pl-10"
                                />
                            </div>
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium">Status</label>
                            <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                    <Button
                                        variant="outline"
                                        className="w-full justify-start">
                                        <Filter className="w-4 h-4 mr-2" />
                                        {statusFilter === 'all' ? 'All Status' : statusFilter}
                                    </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent>
                                    <DropdownMenuItem onClick={() => setStatusFilter('all')}>All Status</DropdownMenuItem>
                                    <DropdownMenuItem onClick={() => setStatusFilter('active')}>Active</DropdownMenuItem>
                                    <DropdownMenuItem onClick={() => setStatusFilter('draft')}>Draft</DropdownMenuItem>
                                    <DropdownMenuItem onClick={() => setStatusFilter('inactive')}>Inactive</DropdownMenuItem>
                                </DropdownMenuContent>
                            </DropdownMenu>
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium">Category</label>
                            <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                    <Button
                                        variant="outline"
                                        className="w-full justify-start">
                                        <Filter className="w-4 h-4 mr-2" />
                                        {categoryFilter === 'all' ? 'All Categories' : categoryFilter}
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
                </CardContent>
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
                                                <TableCell>
                                                    <DropdownMenu>
                                                        <DropdownMenuTrigger asChild>
                                                            <Button
                                                                variant="ghost"
                                                                className="p-0 h-auto font-medium"
                                                                disabled={updateStatusMutation.isPending}>
                                                                {getStatusBadge(product.status)}
                                                            </Button>
                                                        </DropdownMenuTrigger>
                                                        <DropdownMenuContent>
                                                            <DropdownMenuLabel>Change Status</DropdownMenuLabel>
                                                            <DropdownMenuSeparator />
                                                            {Object.values(EProductStatus).map((status) => (
                                                                <DropdownMenuItem
                                                                    key={status}
                                                                    onClick={() => handleStatusUpdate(product._id, status)}
                                                                    disabled={product.status === status}
                                                                    className="capitalize">
                                                                    {status.replace('-', ' ')}
                                                                </DropdownMenuItem>
                                                            ))}
                                                        </DropdownMenuContent>
                                                    </DropdownMenu>
                                                </TableCell>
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
                                                            <DropdownMenuSeparator />
                                                            <DropdownMenuItem
                                                                className="text-red-600"
                                                                onClick={() => setProductToDelete(product)}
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
                                    <Package className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                                    <h3 className="text-lg font-medium mb-2">No products found</h3>
                                    <p className="text-muted-foreground mb-4">
                                        {searchTerm || statusFilter !== 'all' || categoryFilter !== 'all'
                                            ? 'Try adjusting your search or filters'
                                            : 'Get started by adding your first product'}
                                    </p>
                                    <Button asChild>
                                        <Link href="/admin/products/add">
                                            <Plus className="w-4 h-4 mr-2" />
                                            Add Product
                                        </Link>
                                    </Button>
                                </div>
                            )}

                            {pagination.total > 1 && (
                                <div className="flex items-center justify-between pt-4">
                                    <p className="text-sm text-muted-foreground">
                                        Showing {(pagination.current - 1) * limit + 1} to{' '}
                                        {Math.min(pagination.current * limit, pagination.totalItems)} of {pagination.totalItems} products
                                    </p>
                                    <div className="flex items-center space-x-2">
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() => setPage(page - 1)}
                                            disabled={page <= 1 || isLoading}>
                                            Previous
                                        </Button>
                                        <span className="text-sm text-muted-foreground">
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

            <AlertDialog
                open={!!productToDelete}
                onOpenChange={(open) => !open && setProductToDelete(null)}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                        <AlertDialogDescription>
                            This action cannot be undone. This will permanently delete the product "{productToDelete?.name}".
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel onClick={() => setProductToDelete(null)}>Cancel</AlertDialogCancel>
                        <AlertDialogAction
                            onClick={confirmDelete}
                            className="bg-red-600 hover:bg-red-700"
                            disabled={deleteProductMutation.isPending}>
                            {deleteProductMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Delete'}
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
    )
}

