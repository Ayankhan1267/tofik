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
    DropdownMenu, 
    DropdownMenuContent, 
    DropdownMenuItem, 
    DropdownMenuTrigger 
} from '@/components/ui/dropdown-menu'
import { 
    Select, 
    SelectContent, 
    SelectItem, 
    SelectTrigger, 
    SelectValue 
} from '@/components/ui/select'
import { useAdminBanners, useToggleBannerStatus, useDeleteBanner } from '@/hooks/useBanners'
import { 
    Plus, 
    Search, 
    MoreHorizontal, 
    Edit, 
    Eye, 
    Trash2,
    Power,
    PowerOff,
    Calendar,
    ExternalLink
} from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { format } from 'date-fns'
import { toast } from 'sonner'

export default function BannersPage() {
    const router = useRouter()
    const [filters, setFilters] = useState({
        page: 1,
        limit: 10,
        isActive: '',
        sortBy: 'displayOrder',
        sortOrder: 'asc'
    })

    const { data, isLoading, error } = useAdminBanners(filters)
    const toggleBannerMutation = useToggleBannerStatus()
    const deleteBannerMutation = useDeleteBanner()

    const banners = data?.banners || []
    const pagination = data?.pagination || {}

    const handleToggleStatus = (bannerId, currentStatus) => {
        toggleBannerMutation.mutate({ 
            id: bannerId, 
            isActive: !currentStatus 
        })
    }

    const handleDelete = (bannerId) => {
        if (window.confirm('Are you sure you want to delete this banner? This action cannot be undone.')) {
            deleteBannerMutation.mutate(bannerId)
        }
    }

    const handleFilterChange = (key, value) => {
        setFilters(prev => ({
            ...prev,
            [key]: value,
            page: key !== 'page' ? 1 : value // Reset to page 1 when other filters change
        }))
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
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">Error Loading Banners</h3>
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
                    <h1 className="text-3xl font-bold text-gray-900">Banner Management</h1>
                    <p className="text-gray-600 mt-2">Manage promotional banners and campaigns</p>
                </div>
                <Button 
                    asChild 
                    className="bg-teal-600 hover:bg-teal-700">
                    <Link 
                        href="/admin/banners/add" 
                        className="flex items-center gap-2">
                        <Plus className="w-4 h-4" />
                        Add Banner
                    </Link>
                </Button>
            </div>

            {/* Filters */}
            <Card>
                <CardHeader>
                    <CardTitle className="text-lg font-semibold">Filters</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                        <div className="space-y-2">
                            <label className="text-sm font-medium">Status</label>
                            <Select
                                value={filters.isActive}
                                onValueChange={(value) => handleFilterChange('isActive', value)}>
                                <SelectTrigger>
                                    <SelectValue placeholder="All Statuses" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="">All Statuses</SelectItem>
                                    <SelectItem value="true">Active</SelectItem>
                                    <SelectItem value="false">Inactive</SelectItem>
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
                                    <SelectItem value="displayOrder">Display Order</SelectItem>
                                    <SelectItem value="title">Title</SelectItem>
                                    <SelectItem value="createdAt">Created Date</SelectItem>
                                    <SelectItem value="updatedAt">Updated Date</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium">Sort Order</label>
                            <Select
                                value={filters.sortOrder}
                                onValueChange={(value) => handleFilterChange('sortOrder', value)}>
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="asc">Ascending</SelectItem>
                                    <SelectItem value="desc">Descending</SelectItem>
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

            {/* Banners Table */}
            <Card>
                <CardHeader>
                    <div className="flex items-center justify-between">
                        <div>
                            <CardTitle className="text-lg font-semibold">Banners</CardTitle>
                            <CardDescription>
                                {pagination.totalItems ? `${pagination.totalItems} total banners` : 'No banners found'}
                            </CardDescription>
                        </div>
                    </div>
                </CardHeader>
                <CardContent>
                    {banners.length === 0 ? (
                        <div className="text-center py-12">
                            <div className="mx-auto w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                                <Image className="w-8 h-8 text-gray-400" />
                            </div>
                            <h3 className="text-lg font-semibold text-gray-900 mb-2">No banners found</h3>
                            <p className="text-gray-600 mb-4">Get started by creating your first banner</p>
                            <Button asChild>
                                <Link href="/admin/banners/add">
                                    <Plus className="w-4 h-4 mr-2" />
                                    Add Banner
                                </Link>
                            </Button>
                        </div>
                    ) : (
                        <>
                            <div className="overflow-x-auto">
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>Banner</TableHead>
                                            <TableHead>Status</TableHead>
                                            <TableHead>Display Order</TableHead>
                                            <TableHead>Schedule</TableHead>
                                            <TableHead>Created</TableHead>
                                            <TableHead>Actions</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {banners.map((banner) => (
                                            <TableRow key={banner._id}>
                                                <TableCell>
                                                    <div className="flex items-center gap-3">
                                                        <div className="w-12 h-12 rounded-lg overflow-hidden bg-gray-100 flex-shrink-0">
                                                            <img
                                                                src={banner.image?.url}
                                                                alt={banner.image?.altText || banner.title}
                                                                className="w-full h-full object-cover"
                                                            />
                                                        </div>
                                                        <div className="min-w-0 flex-1">
                                                            <p className="font-medium text-gray-900 truncate">
                                                                {banner.title}
                                                            </p>
                                                            {banner.description && (
                                                                <p className="text-sm text-gray-500 truncate">
                                                                    {banner.description}
                                                                </p>
                                                            )}
                                                            {banner.link?.url && (
                                                                <div className="flex items-center gap-1 mt-1">
                                                                    <ExternalLink className="w-3 h-3 text-gray-400" />
                                                                    <span className="text-xs text-gray-500 truncate max-w-40">
                                                                        {banner.link.url}
                                                                    </span>
                                                                </div>
                                                            )}
                                                        </div>
                                                    </div>
                                                </TableCell>
                                                <TableCell>
                                                    <Badge
                                                        variant={banner.isActive ? "default" : "secondary"}
                                                        className={banner.isActive 
                                                            ? "bg-green-100 text-green-700 hover:bg-green-100" 
                                                            : "bg-gray-100 text-gray-700"
                                                        }>
                                                        {banner.isActive ? 'Active' : 'Inactive'}
                                                    </Badge>
                                                </TableCell>
                                                <TableCell>
                                                    <span className="font-medium">{banner.displayOrder}</span>
                                                </TableCell>
                                                <TableCell>
                                                    <div className="text-sm">
                                                        {banner.startDate || banner.endDate ? (
                                                            <div className="space-y-1">
                                                                {banner.startDate && (
                                                                    <div className="text-gray-600">
                                                                        From: {format(new Date(banner.startDate), 'MMM dd, yyyy')}
                                                                    </div>
                                                                )}
                                                                {banner.endDate && (
                                                                    <div className="text-gray-600">
                                                                        Until: {format(new Date(banner.endDate), 'MMM dd, yyyy')}
                                                                    </div>
                                                                )}
                                                            </div>
                                                        ) : (
                                                            <span className="text-gray-500">No schedule</span>
                                                        )}
                                                    </div>
                                                </TableCell>
                                                <TableCell>
                                                    <div className="text-sm text-gray-600">
                                                        {format(new Date(banner.createdAt), 'MMM dd, yyyy')}
                                                    </div>
                                                    {banner.createdBy && (
                                                        <div className="text-xs text-gray-500">
                                                            by {banner.createdBy.firstName} {banner.createdBy.lastName}
                                                        </div>
                                                    )}
                                                </TableCell>
                                                <TableCell>
                                                    <DropdownMenu>
                                                        <DropdownMenuTrigger asChild>
                                                            <Button variant="ghost" className="h-8 w-8 p-0">
                                                                <MoreHorizontal className="h-4 w-4" />
                                                            </Button>
                                                        </DropdownMenuTrigger>
                                                        <DropdownMenuContent align="end">
                                                            <DropdownMenuItem
                                                                onClick={() => router.push(`/admin/banners/${banner._id}`)}>
                                                                <Eye className="w-4 h-4 mr-2" />
                                                                View Details
                                                            </DropdownMenuItem>
                                                            <DropdownMenuItem
                                                                onClick={() => router.push(`/admin/banners/edit/${banner._id}`)}>
                                                                <Edit className="w-4 h-4 mr-2" />
                                                                Edit
                                                            </DropdownMenuItem>
                                                            <DropdownMenuItem
                                                                onClick={() => handleToggleStatus(banner._id, banner.isActive)}
                                                                disabled={toggleBannerMutation.isPending}>
                                                                {banner.isActive ? (
                                                                    <>
                                                                        <PowerOff className="w-4 h-4 mr-2" />
                                                                        Deactivate
                                                                    </>
                                                                ) : (
                                                                    <>
                                                                        <Power className="w-4 h-4 mr-2" />
                                                                        Activate
                                                                    </>
                                                                )}
                                                            </DropdownMenuItem>
                                                            <DropdownMenuItem
                                                                onClick={() => handleDelete(banner._id)}
                                                                disabled={deleteBannerMutation.isPending}
                                                                className="text-red-600 focus:text-red-600">
                                                                <Trash2 className="w-4 h-4 mr-2" />
                                                                Delete
                                                            </DropdownMenuItem>
                                                        </DropdownMenuContent>
                                                    </DropdownMenu>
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
                                        {pagination.totalItems} banners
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