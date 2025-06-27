'use client'

import { useState } from 'react'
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
import { Search, Plus, Filter, MoreHorizontal, Edit, Eye, Trash2, Package, Star, TrendingUp, TrendingDown } from 'lucide-react'
import Link from 'next/link'

// Mock products data based on product.http structure
const mockProducts = [
    {
        id: '507f1f77bcf86cd799439011',
        name: 'Pure Radiance Oil',
        slug: 'pure-radiance-oil',
        category: 'face-oil',
        subcategory: 'anti-aging',
        skinType: ['oily', 'combination', 'mature'],
        basePrice: 499,
        discountPercentage: 20,
        status: 'active',
        badges: ['bestseller'],
        stock: 100,
        sales: 124,
        rating: 4.8,
        reviews: 89,
        createdAt: '2024-01-15',
        image: '/images/product1.png'
    },
    {
        id: '507f1f77bcf86cd799439012',
        name: 'Hydrating Serum',
        slug: 'hydrating-serum',
        category: 'serum',
        subcategory: 'hydration',
        skinType: ['dry', 'normal'],
        basePrice: 599,
        discountPercentage: 15,
        status: 'active',
        badges: ['new'],
        stock: 75,
        sales: 98,
        rating: 4.6,
        reviews: 67,
        createdAt: '2024-01-20',
        image: '/images/product2.png'
    },
    {
        id: '507f1f77bcf86cd799439013',
        name: 'Gentle Cleanser',
        slug: 'gentle-cleanser',
        category: 'cleanser',
        subcategory: 'daily-care',
        skinType: ['sensitive', 'normal'],
        basePrice: 299,
        discountPercentage: 10,
        status: 'active',
        badges: [],
        stock: 150,
        sales: 87,
        rating: 4.4,
        reviews: 45,
        createdAt: '2024-01-10',
        image: '/images/product1.png'
    },
    {
        id: '507f1f77bcf86cd799439014',
        name: 'Night Cream',
        slug: 'night-cream',
        category: 'moisturizer',
        subcategory: 'night-care',
        skinType: ['dry', 'mature'],
        basePrice: 899,
        discountPercentage: 25,
        status: 'draft',
        badges: ['premium'],
        stock: 50,
        sales: 76,
        rating: 4.9,
        reviews: 112,
        createdAt: '2024-01-25',
        image: '/images/product2.png'
    },
    {
        id: '507f1f77bcf86cd799439015',
        name: 'Vitamin C Serum',
        slug: 'vitamin-c-serum',
        category: 'serum',
        subcategory: 'brightening',
        skinType: ['normal', 'oily'],
        basePrice: 699,
        discountPercentage: 0,
        status: 'inactive',
        badges: [],
        stock: 0,
        sales: 34,
        rating: 4.2,
        reviews: 23,
        createdAt: '2024-01-05',
        image: '/images/product1.png'
    }
]

export default function ProductsPage() {
    const [searchTerm, setSearchTerm] = useState('')
    const [statusFilter, setStatusFilter] = useState('all')
    const [categoryFilter, setCategoryFilter] = useState('all')

    const filteredProducts = mockProducts.filter((product) => {
        const matchesSearch =
            product.name.toLowerCase().includes(searchTerm.toLowerCase()) || product.category.toLowerCase().includes(searchTerm.toLowerCase())
        const matchesStatus = statusFilter === 'all' || product.status === statusFilter
        const matchesCategory = categoryFilter === 'all' || product.category === categoryFilter

        return matchesSearch && matchesStatus && matchesCategory
    })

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
        return basePrice - (basePrice * discountPercentage) / 100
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
                                <p className="text-2xl font-bold text-gray-900">{mockProducts.length}</p>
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
                                <p className="text-2xl font-bold text-gray-900">{mockProducts.filter((p) => p.status === 'active').length}</p>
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
                                <p className="text-2xl font-bold text-gray-900">{mockProducts.filter((p) => p.stock < 75).length}</p>
                            </div>
                            <TrendingDown className="h-8 w-8 text-yellow-600" />
                        </div>
                    </CardContent>
                </Card>
                <Card>
                    <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-600">Avg Rating</p>
                                <p className="text-2xl font-bold text-gray-900">4.6</p>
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
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Product</TableHead>
                                <TableHead>Category</TableHead>
                                <TableHead>Price</TableHead>
                                <TableHead>Stock</TableHead>
                                <TableHead>Sales</TableHead>
                                <TableHead>Rating</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {filteredProducts.map((product) => (
                                <TableRow key={product.id}>
                                    <TableCell>
                                        <div className="flex items-center gap-3">
                                            <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center">
                                                <Package className="w-6 h-6 text-gray-400" />
                                            </div>
                                            <div>
                                                <p className="font-medium text-gray-900">{product.name}</p>
                                                <div className="flex gap-1 mt-1">
                                                    {product.badges.map((badge) => (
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
                                            <p className="font-medium">₹{getDiscountedPrice(product.basePrice, product.discountPercentage)}</p>
                                            {product.discountPercentage > 0 && (
                                                <p className="text-sm text-gray-500 line-through">₹{product.basePrice}</p>
                                            )}
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        <div className="flex items-center gap-2">
                                            <span className={product.stock < 75 ? 'text-red-600 font-medium' : 'text-gray-900'}>{product.stock}</span>
                                            {product.stock < 75 && (
                                                <Badge
                                                    variant=""
                                                    className="text-xs">
                                                    Low
                                                </Badge>
                                            )}
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        <span className="font-medium">{product.sales}</span>
                                    </TableCell>
                                    <TableCell>
                                        <div className="flex items-center gap-1">
                                            <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                                            <span>{product.rating}</span>
                                            <span className="text-gray-500 text-sm">({product.reviews})</span>
                                        </div>
                                    </TableCell>
                                    <TableCell>{getStatusBadge(product.status)}</TableCell>
                                    <TableCell className="text-right">
                                        <DropdownMenu>
                                            <DropdownMenuTrigger asChild>
                                                <Button
                                                    variant="ghost"
                                                    size="sm">
                                                    <MoreHorizontal className="w-4 h-4" />
                                                </Button>
                                            </DropdownMenuTrigger>
                                            <DropdownMenuContent align="end">
                                                <DropdownMenuLabel>Actions</DropdownMenuLabel>
                                                <DropdownMenuSeparator />
                                                <DropdownMenuItem asChild>
                                                    <Link href={`/products/${product.id}`}>
                                                        <Eye className="w-4 h-4 mr-2" />
                                                        View Product
                                                    </Link>
                                                </DropdownMenuItem>
                                                <DropdownMenuItem asChild>
                                                    <Link href={`/admin/products/edit/${product.id}`}>
                                                        <Edit className="w-4 h-4 mr-2" />
                                                        Edit Product
                                                    </Link>
                                                </DropdownMenuItem>
                                                <DropdownMenuSeparator />
                                                <DropdownMenuItem className="text-red-600">
                                                    <Trash2 className="w-4 h-4 mr-2" />
                                                    Delete Product
                                                </DropdownMenuItem>
                                            </DropdownMenuContent>
                                        </DropdownMenu>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>

                    {filteredProducts.length === 0 && (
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
                </CardContent>
            </Card>
        </div>
    )
}
