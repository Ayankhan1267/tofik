'use client'

import { useState, useEffect, useMemo } from 'react'
import {
    Plus,
    Search,
    Filter,
    Download,
    Eye,
    Edit,
    Trash2,
    ToggleLeft,
    ToggleRight,
    ArrowUpDown,
    ArrowUp,
    ArrowDown,
    MoreHorizontal
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger
} from '@/components/ui/alert-dialog'
import { useAdminCoupons, useDeleteCoupon, useToggleCouponStatus, useCouponAnalytics } from '@/hooks/useAdminCoupons'
import { toast } from 'sonner'
import CouponForm from './CouponForm'
import CouponDetails from './CouponDetails'
import { Table, TableHead, TableHeader, TableRow, TableBody } from '@/components/ui/table'
import { TableCell } from '@/components/ui/table'
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'

export default function CouponsPage() {
    const [filters, setFilters] = useState({
        search: '',
        status: 'all',
        discountType: 'all-types',
        sortBy: 'createdAt',
        sortOrder: 'desc'
    })

    const [currentPage, setCurrentPage] = useState(1)
    const [itemsPerPage] = useState(10)
    const [selectedCoupon, setSelectedCoupon] = useState(null)
    const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false)
    const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
    const [isDetailsDialogOpen, setIsDetailsDialogOpen] = useState(false)

    // Fetch all coupons without pagination for client-side filtering
    const { data: couponsData, isLoading, error } = useAdminCoupons({ limit: 1000 })
    const { data: analytics } = useCouponAnalytics()
    const deleteCoupon = useDeleteCoupon()
    const toggleStatus = useToggleCouponStatus()

    const allCoupons = couponsData?.data?.coupons || []

    // Client-side filtering and sorting logic
    const filteredAndSortedCoupons = useMemo(() => {
        let filtered = [...allCoupons]

        // Search filter
        if (filters.search) {
            const searchTerm = filters.search.toLowerCase()
            filtered = filtered.filter(
                (coupon) =>
                    coupon.name.toLowerCase().includes(searchTerm) ||
                    coupon.code.toLowerCase().includes(searchTerm) ||
                    (coupon.description && coupon.description.toLowerCase().includes(searchTerm))
            )
        }

        // Status filter
        if (filters.status !== 'all') {
            const now = new Date()
            filtered = filtered.filter((coupon) => {
                const isExpired = new Date(coupon.expiryDate) <= now
                const isLimitReached = coupon.usageLimit && coupon.usedCount >= coupon.usageLimit

                switch (filters.status) {
                    case 'active':
                        return coupon.isActive && !isExpired && !isLimitReached
                    case 'expired':
                        return isExpired
                    case 'inactive':
                        return !coupon.isActive
                    default:
                        return true
                }
            })
        }

        // Discount type filter
        if (filters.discountType !== 'all-types') {
            filtered = filtered.filter((coupon) => coupon.discountType === filters.discountType)
        }

        // Sorting
        filtered.sort((a, b) => {
            let aValue, bValue

            switch (filters.sortBy) {
                case 'name':
                    aValue = a.name.toLowerCase()
                    bValue = b.name.toLowerCase()
                    break
                case 'code':
                    aValue = a.code.toLowerCase()
                    bValue = b.code.toLowerCase()
                    break
                case 'discount':
                    aValue = a.discount
                    bValue = b.discount
                    break
                case 'usedCount':
                    aValue = a.usedCount || 0
                    bValue = b.usedCount || 0
                    break
                case 'expiryDate':
                    aValue = new Date(a.expiryDate)
                    bValue = new Date(b.expiryDate)
                    break
                case 'createdAt':
                default:
                    aValue = new Date(a.createdAt)
                    bValue = new Date(b.createdAt)
                    break
            }

            if (filters.sortOrder === 'asc') {
                return aValue > bValue ? 1 : -1
            } else {
                return aValue < bValue ? 1 : -1
            }
        })

        return filtered
    }, [allCoupons, filters])

    // Pagination logic
    const totalItems = filteredAndSortedCoupons.length
    const totalPages = Math.ceil(totalItems / itemsPerPage)
    const startIndex = (currentPage - 1) * itemsPerPage
    const endIndex = startIndex + itemsPerPage
    const currentCoupons = filteredAndSortedCoupons.slice(startIndex, endIndex)

    // Reset to first page when filters change
    useEffect(() => {
        setCurrentPage(1)
    }, [filters])

    const handleFilterChange = (key, value) => {
        setFilters((prev) => ({
            ...prev,
            [key]: value
        }))
    }

    const handlePageChange = (page) => {
        setCurrentPage(page)
    }

    const handleDeleteCoupon = async (couponId) => {
        try {
            await deleteCoupon.mutateAsync(couponId)
            toast.success('Coupon deleted')
        } catch (error) {
            console.error('Error deleting coupon:', error)
        }
    }

    const handleToggleStatus = async (couponId, currentStatus) => {
        try {
            await toggleStatus.mutateAsync({ id: couponId, isActive: !currentStatus })
            toast.success('Status updated')
        } catch (error) {
            console.error('Error toggling coupon status:', error)
        }
    }

    const handleEditCoupon = (coupon) => {
        setSelectedCoupon(coupon)
        setIsEditDialogOpen(true)
    }

    const handleViewDetails = (coupon) => {
        setSelectedCoupon(coupon)
        setIsDetailsDialogOpen(true)
    }

    const getStatusBadge = (coupon) => {
        const now = new Date()
        const isExpired = new Date(coupon.expiryDate) <= now

        if (!coupon.isActive) {
            return <Badge variant="secondary">Inactive</Badge>
        }
        if (isExpired) {
            return <Badge variant="destructive">Expired</Badge>
        }
        if (coupon.usageLimit && coupon.usedCount >= coupon.usageLimit) {
            return <Badge variant="destructive">Limit Reached</Badge>
        }
        return <Badge variant="default">Active</Badge>
    }

    const getDiscountText = (coupon) => {
        if (coupon.discountType === 'percentage') {
            return `${coupon.discount}% OFF`
        }
        return `₹${coupon.discount} OFF`
    }

    if (error) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="text-center">
                    <p className="text-red-500 mb-2">Error loading coupons</p>
                    <Button onClick={() => window.location.reload()}>Retry</Button>
                </div>
            </div>
        )
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Coupons</h1>
                    <p className="text-muted-foreground">Manage discount coupons and promotional offers</p>
                </div>
                <Dialog
                    open={isCreateDialogOpen}
                    onOpenChange={setIsCreateDialogOpen}>
                    <DialogTrigger asChild>
                        <Button>
                            <Plus className="mr-2 h-4 w-4" />
                            Create Coupon
                        </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
                        <DialogHeader>
                            <DialogTitle>Create New Coupon</DialogTitle>
                            <DialogDescription>Create a new discount coupon with your desired settings</DialogDescription>
                        </DialogHeader>
                        <CouponForm
                            onSuccess={() => setIsCreateDialogOpen(false)}
                            mode="create"
                        />
                    </DialogContent>
                </Dialog>
            </div>

            {/* Analytics Cards */}
            {analytics?.data && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Total Coupons</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{analytics.data.totalCoupons}</div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Active Coupons</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{analytics.data.activeCoupons}</div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Used Coupons</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{analytics.data.usedCoupons}</div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Usage Rate</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{analytics.data.usageRate}%</div>
                        </CardContent>
                    </Card>
                </div>
            )}

            {/* Filters */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Filter className="h-5 w-5" />
                        Filters
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                        <div className="space-y-2">
                            <label className="text-sm font-medium">Search</label>
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                                <Input
                                    placeholder="Search coupons..."
                                    value={filters.search}
                                    onChange={(e) => handleFilterChange('search', e.target.value)}
                                    className="pl-10"
                                />
                            </div>
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium">Status</label>
                            <Select
                                value={filters.status}
                                onValueChange={(value) => handleFilterChange('status', value)}>
                                <SelectTrigger>
                                    <SelectValue placeholder="All Status" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">All Status</SelectItem>
                                    <SelectItem value="active">Active</SelectItem>
                                    <SelectItem value="expired">Expired</SelectItem>
                                    <SelectItem value="inactive">Inactive</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium">Discount Type</label>
                            <Select
                                value={filters.discountType}
                                onValueChange={(value) => handleFilterChange('discountType', value)}>
                                <SelectTrigger>
                                    <SelectValue placeholder="All Types" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all-types">All Types</SelectItem>
                                    <SelectItem value="percentage">Percentage</SelectItem>
                                    <SelectItem value="fixed">Fixed Amount</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium">Sort By</label>
                            <div className="flex gap-2">
                                <Select
                                    value={filters.sortBy}
                                    onValueChange={(value) => handleFilterChange('sortBy', value)}>
                                    <SelectTrigger className="flex-1">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="createdAt">Created Date</SelectItem>
                                        <SelectItem value="expiryDate">Expiry Date</SelectItem>
                                        <SelectItem value="name">Name</SelectItem>
                                        <SelectItem value="code">Code</SelectItem>
                                        <SelectItem value="discount">Discount</SelectItem>
                                        <SelectItem value="usedCount">Usage Count</SelectItem>
                                    </SelectContent>
                                </Select>
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => handleFilterChange('sortOrder', filters.sortOrder === 'asc' ? 'desc' : 'asc')}
                                    className="px-2">
                                    {filters.sortOrder === 'asc' ? <ArrowUp className="h-4 w-4" /> : <ArrowDown className="h-4 w-4" />}
                                </Button>
                            </div>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Coupons Table */}
            <Card>
                <CardHeader>
                    <CardTitle>Coupons List</CardTitle>
                    <CardDescription>
                        Showing {currentCoupons.length} of {totalItems} coupons
                        {filters.search && ` (filtered from ${allCoupons.length} total)`}
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    {isLoading ? (
                        <div className="flex items-center justify-center h-32">
                            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
                        </div>
                    ) : currentCoupons.length === 0 ? (
                        <div className="text-center py-12">
                            <p className="text-muted-foreground">
                                {filteredAndSortedCoupons.length === 0 ? 'No coupons found' : 'No coupons match your filters'}
                            </p>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Code</TableHead>
                                        <TableHead>Name</TableHead>
                                        <TableHead>Discount</TableHead>
                                        <TableHead>Usage</TableHead>
                                        <TableHead>Expiry</TableHead>
                                        <TableHead>Website Visible</TableHead>
                                        <TableHead>Status</TableHead>
                                        <TableHead className="text-right">Actions</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {currentCoupons.map((coupon) => (
                                        <TableRow
                                            key={coupon._id}
                                            className="hover:bg-gray-50">
                                            <TableCell>
                                                <code className="bg-gray-100 px-2 py-1 rounded text-sm font-mono">{coupon.code}</code>
                                            </TableCell>
                                            <TableCell className="font-medium">{coupon.name}</TableCell>
                                            <TableCell>
                                                <Badge variant="outline">{getDiscountText(coupon)}</Badge>
                                            </TableCell>
                                            <TableCell>
                                                {coupon.usedCount} / {coupon.usageLimit || '∞'}
                                            </TableCell>
                                            <TableCell>
                                                {new Date(coupon.expiryDate).toLocaleDateString('en-GB', {
                                                    timeZone: 'UTC'
                                                })}
                                            </TableCell>
                                            <TableCell>
                                                {coupon.isVisible ? (
                                                    <Badge variant="outline" className="text-green-600 border-green-200 bg-green-50">Yes</Badge>
                                                ) : (
                                                    <Badge variant="outline" className="text-gray-400 border-gray-200">No</Badge>
                                                )}
                                            </TableCell>
                                            <TableCell>{getStatusBadge(coupon)}</TableCell>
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
                                                        <DropdownMenuItem onClick={() => handleViewDetails(coupon)}>
                                                            <Eye className="h-4 w-4 mr-2" />
                                                            View Details
                                                        </DropdownMenuItem>
                                                        <DropdownMenuItem onClick={() => handleEditCoupon(coupon)}>
                                                            <Edit className="h-4 w-4 mr-2" />
                                                            Edit Coupon
                                                        </DropdownMenuItem>
                                                        <DropdownMenuItem onClick={() => handleToggleStatus(coupon._id, coupon.isActive)}>
                                                            {coupon.isActive ? (
                                                                <ToggleRight className="h-4 w-4 mr-2 text-green-600" />
                                                            ) : (
                                                                <ToggleLeft className="h-4 w-4 mr-2 text-gray-400" />
                                                            )}
                                                            {coupon.isActive ? 'Deactivate' : 'Activate'}
                                                        </DropdownMenuItem>
                                                        <DropdownMenuSeparator />
                                                        <AlertDialog>
                                                            <AlertDialogTrigger asChild>
                                                                <DropdownMenuItem className="text-red-600">
                                                                    <Trash2 className="h-4 w-4 mr-2" />
                                                                    Delete Coupon
                                                                </DropdownMenuItem>
                                                            </AlertDialogTrigger>
                                                            <AlertDialogContent>
                                                                <AlertDialogHeader>
                                                                    <AlertDialogTitle>Delete Coupon</AlertDialogTitle>
                                                                    <AlertDialogDescription>
                                                                        Are you sure you want to delete the coupon "{coupon.name}"? This action cannot
                                                                        be undone.
                                                                    </AlertDialogDescription>
                                                                </AlertDialogHeader>
                                                                <AlertDialogFooter>
                                                                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                                                                    <AlertDialogAction
                                                                        onClick={() => handleDeleteCoupon(coupon._id)}
                                                                        className="bg-red-600 hover:bg-red-700">
                                                                        Delete
                                                                    </AlertDialogAction>
                                                                </AlertDialogFooter>
                                                            </AlertDialogContent>
                                                        </AlertDialog>
                                                    </DropdownMenuContent>
                                                </DropdownMenu>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </div>
                    )}

                    {/* Pagination */}
                    {totalPages > 1 && (
                        <div className="flex items-center justify-between mt-4">
                            <p className="text-sm text-muted-foreground">
                                Page {currentPage} of {totalPages}
                            </p>
                            <div className="flex items-center space-x-2">
                                <Button
                                    variant="outline"
                                    size="sm"
                                    disabled={currentPage === 1}
                                    onClick={() => handlePageChange(currentPage - 1)}>
                                    Previous
                                </Button>
                                <Button
                                    variant="outline"
                                    size="sm"
                                    disabled={currentPage === totalPages}
                                    onClick={() => handlePageChange(currentPage + 1)}>
                                    Next
                                </Button>
                            </div>
                        </div>
                    )}
                </CardContent>
            </Card>

            {/* Edit Dialog */}
            <Dialog
                open={isEditDialogOpen}
                onOpenChange={setIsEditDialogOpen}>
                <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle>Edit Coupon</DialogTitle>
                        <DialogDescription>Update the coupon details and settings</DialogDescription>
                    </DialogHeader>
                    {selectedCoupon && (
                        <CouponForm
                            coupon={selectedCoupon}
                            onSuccess={() => setIsEditDialogOpen(false)}
                            mode="edit"
                        />
                    )}
                </DialogContent>
            </Dialog>

            {/* Details Dialog */}
            <Dialog
                open={isDetailsDialogOpen}
                onOpenChange={setIsDetailsDialogOpen}>
                <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle>Coupon Details</DialogTitle>
                        <DialogDescription>Detailed information about the coupon</DialogDescription>
                    </DialogHeader>
                    {selectedCoupon && <CouponDetails coupon={selectedCoupon} />}
                </DialogContent>
            </Dialog>
        </div>
    )
}
