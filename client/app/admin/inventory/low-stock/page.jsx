'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { 
    Table, 
    TableBody, 
    TableCell, 
    TableHead, 
    TableHeader, 
    TableRow 
} from '@/components/ui/table'
import { 
    Select, 
    SelectContent, 
    SelectItem, 
    SelectTrigger, 
    SelectValue 
} from '@/components/ui/select'
import { useLowStockAlerts } from '@/hooks/useLowStock'
import { 
    AlertTriangle, 
    Package, 
    TrendingDown,
    ArrowUpDown,
    Filter,
    Download
} from 'lucide-react'
import Link from 'next/link'

export default function LowStockAlertsPage() {
    const [filters, setFilters] = useState({
        threshold: 10,
        page: 1,
        limit: 25,
        sortBy: 'stock',
        sortOrder: 'asc',
        category: '',
        status: 'active'
    })

    const { data, isLoading, error } = useLowStockAlerts(filters)
    
    const products = data?.products || []
    const pagination = data?.pagination || {}
    const statistics = data?.statistics || {}

    const handleFilterChange = (key, value) => {
        setFilters(prev => ({
            ...prev,
            [key]: value,
            page: key !== 'page' ? 1 : value // Reset to page 1 when other filters change
        }))
    }

    const getStockStatusColor = (stock, threshold) => {
        if (stock === 0) return 'bg-red-100 text-red-700'
        if (stock <= threshold * 0.5) return 'bg-orange-100 text-orange-700'
        return 'bg-yellow-100 text-yellow-700'
    }

    const getStockStatusText = (stock) => {
        if (stock === 0) return 'Out of Stock'
        if (stock <= 5) return 'Critical'
        return 'Low Stock'
    }

    if (isLoading) {
        return (
            <div className="min-h-[50vh] grid place-items-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-teal-600" />
            </div>
        )
    }

    if (error) {
        return (
            <div className="min-h-[50vh] grid place-items-center">
                <div className="text-center">
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">Error Loading Stock Alerts</h3>
                    <p className="text-gray-600">{error.message}</p>
                </div>
            </div>
        )
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between gap-4 flex-wrap">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">Low Stock Alerts</h1>
                    <p className="text-gray-600 mt-2">Monitor products with low inventory levels</p>
                </div>
                <div className="flex gap-2">
                    <Button variant="outline" size="sm">
                        <Download className="w-4 h-4 mr-2" />
                        Export
                    </Button>
                    <Button asChild>
                        <Link href="/admin/inventory/stock-summary">
                            <Package className="w-4 h-4 mr-2" />
                            Stock Summary
                        </Link>
                    </Button>
                </div>
            </div>

            {/* Statistics Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium text-gray-600">Total Products</CardTitle>
                        <Package className="h-4 w-4 text-teal-600" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-gray-900">{statistics.totalProducts || 0}</div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium text-gray-600">Low Stock Items</CardTitle>
                        <AlertTriangle className="h-4 w-4 text-orange-600" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-orange-600">{statistics.lowStockVariants || 0}</div>
                        <div className="text-sm text-gray-600">
                            {statistics.lowStockPercentage || 0}% of inventory
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium text-gray-600">Out of Stock</CardTitle>
                        <TrendingDown className="h-4 w-4 text-red-600" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-red-600">{statistics.outOfStockVariants || 0}</div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium text-gray-600">Average Stock</CardTitle>
                        <Package className="h-4 w-4 text-teal-600" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-gray-900">{statistics.averageStock || 0}</div>
                    </CardContent>
                </Card>
            </div>

            {/* Filters */}
            <Card>
                <CardHeader>
                    <CardTitle className="text-lg font-semibold flex items-center gap-2">
                        <Filter className="w-5 h-5" />
                        Filters
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                        <div className="space-y-2">
                            <label className="text-sm font-medium">Stock Threshold</label>
                            <Input
                                type="number"
                                min="1"
                                max="100"
                                value={filters.threshold}
                                onChange={(e) => handleFilterChange('threshold', parseInt(e.target.value) || 10)}
                                placeholder="10"
                            />
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium">Category</label>
                            <Select
                                value={filters.category}
                                onValueChange={(value) => handleFilterChange('category', value)}>
                                <SelectTrigger>
                                    <SelectValue placeholder="All Categories" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="">All Categories</SelectItem>
                                    <SelectItem value="skincare">Skincare</SelectItem>
                                    <SelectItem value="haircare">Haircare</SelectItem>
                                    <SelectItem value="bodycare">Body Care</SelectItem>
                                    <SelectItem value="wellness">Wellness</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium">Sort By</label>
                            <Select
                                value={filters.sortBy}
                                onValueChange={(value) => handleFilterChange('sortBy', value)}>
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="stock">Stock Level</SelectItem>
                                    <SelectItem value="name">Product Name</SelectItem>
                                    <SelectItem value="category">Category</SelectItem>
                                    <SelectItem value="updatedAt">Last Updated</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium">Order</label>
                            <Select
                                value={filters.sortOrder}
                                onValueChange={(value) => handleFilterChange('sortOrder', value)}>
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="asc">Low to High</SelectItem>
                                    <SelectItem value="desc">High to Low</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium">Per Page</label>
                            <Select
                                value={filters.limit.toString()}
                                onValueChange={(value) => handleFilterChange('limit', parseInt(value))}>
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="10">10</SelectItem>
                                    <SelectItem value="25">25</SelectItem>
                                    <SelectItem value="50">50</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Products Table */}
            <Card>
                <CardHeader>
                    <div className="flex items-center justify-between">
                        <div>
                            <CardTitle className="text-lg font-semibold">Low Stock Products</CardTitle>
                            <CardDescription>
                                {pagination.totalItems ? `${pagination.totalItems} products need attention` : 'No low stock products found'}
                            </CardDescription>
                        </div>
                    </div>
                </CardHeader>
                <CardContent>
                    {products.length === 0 ? (
                        <div className="text-center py-12">
                            <div className="mx-auto w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4">
                                <Package className="w-8 h-8 text-green-600" />
                            </div>
                            <h3 className="text-lg font-semibold text-gray-900 mb-2">All Stock Levels Look Good!</h3>
                            <p className="text-gray-600 mb-4">No products are currently below the stock threshold of {filters.threshold} units</p>
                        </div>
                    ) : (
                        <>
                            <div className="overflow-x-auto">
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>Product</TableHead>
                                            <TableHead>Category</TableHead>
                                            <TableHead>Variants</TableHead>
                                            <TableHead>Stock Status</TableHead>
                                            <TableHead>Total Stock</TableHead>
                                            <TableHead>Last Updated</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {products.map((product) => (
                                            <TableRow key={product._id}>
                                                <TableCell>
                                                    <div className="flex items-center gap-3">
                                                        <div className="w-12 h-12 rounded-lg overflow-hidden bg-gray-100 flex-shrink-0">
                                                            {product.images?.[0]?.url ? (
                                                                <img
                                                                    src={product.images[0].url}
                                                                    alt={product.name}
                                                                    className="w-full h-full object-cover"
                                                                />
                                                            ) : (
                                                                <div className="w-full h-full flex items-center justify-center">
                                                                    <Package className="w-6 h-6 text-gray-400" />
                                                                </div>
                                                            )}
                                                        </div>
                                                        <div className="min-w-0 flex-1">
                                                            <p className="font-medium text-gray-900 truncate">
                                                                {product.name}
                                                            </p>
                                                            <p className="text-sm text-gray-500">
                                                                {product.variantCount} variant{product.variantCount !== 1 ? 's' : ''}
                                                            </p>
                                                        </div>
                                                    </div>
                                                </TableCell>
                                                <TableCell>
                                                    <Badge variant="outline" className="capitalize">
                                                        {product.category}
                                                    </Badge>
                                                </TableCell>
                                                <TableCell>
                                                    <div className="space-y-1">
                                                        {product.lowStockVariants.map((variant) => (
                                                            <div key={variant._id} className="text-sm">
                                                                <div className="flex items-center justify-between">
                                                                    <span className="text-gray-600">{variant.size}</span>
                                                                    <Badge 
                                                                        className={getStockStatusColor(variant.stock, filters.threshold)}
                                                                        variant="secondary">
                                                                        {variant.stock} units
                                                                    </Badge>
                                                                </div>
                                                                <div className="text-xs text-gray-500">
                                                                    SKU: {variant.sku}
                                                                </div>
                                                            </div>
                                                        ))}
                                                    </div>
                                                </TableCell>
                                                <TableCell>
                                                    <Badge 
                                                        className={getStockStatusColor(product.minStock, filters.threshold)}
                                                        variant="secondary">
                                                        {getStockStatusText(product.minStock)}
                                                    </Badge>
                                                </TableCell>
                                                <TableCell>
                                                    <div className="font-medium">{product.totalStock} units</div>
                                                    <div className="text-sm text-gray-500">
                                                        Min: {product.minStock} units
                                                    </div>
                                                </TableCell>
                                                <TableCell>
                                                    <div className="text-sm text-gray-600">
                                                        {new Date(product.updatedAt).toLocaleDateString()}
                                                    </div>
                                                    <div className="text-xs text-gray-500">
                                                        {new Date(product.updatedAt).toLocaleTimeString()}
                                                    </div>
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </div>

                            {/* Pagination */}
                            {pagination.totalPages > 1 && (
                                <div className="flex items-center justify-between mt-6">
                                    <div className="text-sm text-gray-500">
                                        Showing {((pagination.currentPage - 1) * pagination.itemsPerPage) + 1} to{' '}
                                        {Math.min(pagination.currentPage * pagination.itemsPerPage, pagination.totalItems)} of{' '}
                                        {pagination.totalItems} products
                                    </div>
                                    <div className="flex gap-2">
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() => handleFilterChange('page', pagination.currentPage - 1)}
                                            disabled={!pagination.hasPrevPage}>
                                            Previous
                                        </Button>
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() => handleFilterChange('page', pagination.currentPage + 1)}
                                            disabled={!pagination.hasNextPage}>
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