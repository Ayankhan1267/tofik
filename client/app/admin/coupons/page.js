'use client'

import { useState } from 'react'
import { Plus, Search, Filter, Download, Eye, Edit, Trash2, ToggleLeft, ToggleRight } from 'lucide-react'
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

export default function CouponsPage() {
    const [filters, setFilters] = useState({
        page: 1,
        limit: 10,
        search: '',
        isActive: '',
        discountType: 'all-types',
        status: 'all',
        sortBy: 'createdAt',
        sortOrder: 'desc'
    })

    const [selectedCoupon, setSelectedCoupon] = useState(null)
    const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false)
    const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
    const [isDetailsDialogOpen, setIsDetailsDialogOpen] = useState(false)

    const { data: couponsData, isLoading, error } = useAdminCoupons(filters)
    const { data: analytics } = useCouponAnalytics()
    const deleteCoupon = useDeleteCoupon()
    const toggleStatus = useToggleCouponStatus()

    const coupons = couponsData?.data?.coupons || []
    const pagination = couponsData?.data?.pagination || {}

    const handleFilterChange = (key, value) => {
        // Convert "all-types" back to empty string for discountType filter
        const filterValue = key === 'discountType' && value === 'all-types' ? '' : value

        setFilters((prev) => ({
            ...prev,
            [key]: filterValue,
            page: 1 // Reset to first page when filters change
        }))
    }

    const handlePageChange = (page) => {
        setFilters((prev) => ({ ...prev, page }))
    }

    const handleDeleteCoupon = async (couponId) => {
        try {
            await deleteCoupon.mutateAsync(couponId)
            toast.success('Coupon deleted successfully')
        } catch (error) {
            console.error('Error deleting coupon:', error)
        }
    }

    const handleToggleStatus = async (couponId, currentStatus) => {
        try {
            await toggleStatus.mutateAsync({ id: couponId, isActive: !currentStatus })
            toast.success(`Coupon ${!currentStatus ? 'activated' : 'deactivated'} successfully`)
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
                            <div className="text-2xl font-bold text-green-600">{analytics.data.activeCoupons}</div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Used Coupons</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-blue-600">{analytics.data.usedCoupons}</div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Usage Rate</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-purple-600">{analytics.data.usageRate}%</div>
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
                            <Select
                                value={filters.sortBy}
                                onValueChange={(value) => handleFilterChange('sortBy', value)}>
                                <SelectTrigger>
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
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Coupons Table */}
            <Card>
                <CardHeader>
                    <CardTitle>Coupons List</CardTitle>
                    <CardDescription>
                        Showing {coupons.length} of {pagination.total || 0} coupons
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    {isLoading ? (
                        <div className="flex items-center justify-center h-32">
                            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
                        </div>
                    ) : coupons.length === 0 ? (
                        <div className="text-center py-8">
                            <p className="text-muted-foreground">No coupons found</p>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead>
                                    <tr className="border-b">
                                        <th className="text-left p-2">Code</th>
                                        <th className="text-left p-2">Name</th>
                                        <th className="text-left p-2">Discount</th>
                                        <th className="text-left p-2">Usage</th>
                                        <th className="text-left p-2">Expiry</th>
                                        <th className="text-left p-2">Status</th>
                                        <th className="text-right p-2">Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {coupons.map((coupon) => (
                                        <tr
                                            key={coupon._id}
                                            className="border-b hover:bg-gray-50">
                                            <td className="p-2">
                                                <code className="bg-gray-100 px-2 py-1 rounded text-sm font-mono">{coupon.code}</code>
                                            </td>
                                            <td className="p-2 font-medium">{coupon.name}</td>
                                            <td className="p-2">
                                                <Badge variant="outline">{getDiscountText(coupon)}</Badge>
                                            </td>
                                            <td className="p-2">
                                                {coupon.usedCount} / {coupon.usageLimit || '∞'}
                                            </td>
                                            <td className="p-2">
                                                {new Date(coupon.expiryDate).toLocaleDateString('en-GB', {
                                                    timeZone: 'UTC'
                                                })}
                                            </td>
                                            <td className="p-2">{getStatusBadge(coupon)}</td>
                                            <td className="p-2">
                                                <div className="flex items-center justify-end gap-2">
                                                    <Button
                                                        variant="ghost"
                                                        size="sm"
                                                        onClick={() => handleViewDetails(coupon)}>
                                                        <Eye className="h-4 w-4" />
                                                    </Button>
                                                    <Button
                                                        variant="ghost"
                                                        size="sm"
                                                        onClick={() => handleEditCoupon(coupon)}>
                                                        <Edit className="h-4 w-4" />
                                                    </Button>
                                                    <Button
                                                        variant="ghost"
                                                        size="sm"
                                                        onClick={() => handleToggleStatus(coupon._id, coupon.isActive)}>
                                                        {coupon.isActive ? (
                                                            <ToggleRight className="h-4 w-4 text-green-600" />
                                                        ) : (
                                                            <ToggleLeft className="h-4 w-4 text-gray-400" />
                                                        )}
                                                    </Button>
                                                    <AlertDialog>
                                                        <AlertDialogTrigger asChild>
                                                            <Button
                                                                variant="ghost"
                                                                size="sm">
                                                                <Trash2 className="h-4 w-4 text-red-600" />
                                                            </Button>
                                                        </AlertDialogTrigger>
                                                        <AlertDialogContent>
                                                            <AlertDialogHeader>
                                                                <AlertDialogTitle>Delete Coupon</AlertDialogTitle>
                                                                <AlertDialogDescription>
                                                                    Are you sure you want to delete the coupon "{coupon.name}"? This action cannot be
                                                                    undone.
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
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}

                    {/* Pagination */}
                    {pagination.pages > 1 && (
                        <div className="flex items-center justify-between mt-4">
                            <p className="text-sm text-muted-foreground">
                                Page {pagination.page} of {pagination.pages}
                            </p>
                            <div className="flex gap-2">
                                <Button
                                    variant="outline"
                                    size="sm"
                                    disabled={!pagination.hasPrev}
                                    onClick={() => handlePageChange(pagination.page - 1)}>
                                    Previous
                                </Button>
                                <Button
                                    variant="outline"
                                    size="sm"
                                    disabled={!pagination.hasNext}
                                    onClick={() => handlePageChange(pagination.page + 1)}>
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
