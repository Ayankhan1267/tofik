'use client'

import { useMemo, useState } from 'react'
import { useAdminReviews, useAdminDeleteReview } from '@/hooks/useAdminReviews'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import {
    Search,
    Filter,
    MoreHorizontal,
    Star,
    Trash2,
    Eye,
    Calendar,
    User,
    Package,
    MessageSquare
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { Skeleton } from '@/components/ui/skeleton'
import { toast } from 'sonner'

export default function AdminReviewsPage() {
    const [page, setPage] = useState(1)
    const [limit, setLimit] = useState(20)
    const [search, setSearch] = useState('')
    const [rating, setRating] = useState('')
    const [sortBy, setSortBy] = useState('createdAt')
    const [sortOrder, setSortOrder] = useState('desc')
    const [selectedReview, setSelectedReview] = useState(null)
    const [showViewModal, setShowViewModal] = useState(false)
    const [showDeleteModal, setShowDeleteModal] = useState(false)
    const [reviewToDelete, setReviewToDelete] = useState(null)

    const queryParams = { page, limit, search, rating, sortBy, sortOrder }
    const { data: reviewsData, isLoading, error } = useAdminReviews(queryParams)
    const { mutate: deleteReview, isLoading: isDeleting } = useAdminDeleteReview()

    const reviews = reviewsData?.data?.reviews || []
    const pagination = reviewsData?.data?.pagination || { total: 0, page: 1, totalPages: 1, limit: 20 }

    const handleSearch = (e) => {
        e.preventDefault()
        setPage(1)
    }

    const handleDeleteReview = (review) => {
        setReviewToDelete(review)
        setShowDeleteModal(true)
    }

    const confirmDelete = () => {
        if (reviewToDelete) {
            deleteReview(reviewToDelete._id, {
                onSuccess: () => {
                    setShowDeleteModal(false)
                    setReviewToDelete(null)
                }
            })
        }
    }

    const formatDate = (dateString) => {
        const date = new Date(dateString)
        return date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        })
    }

    const renderStars = (rating) => {
        return (
            <div className="flex items-center gap-1">
                {[...Array(5)].map((_, i) => (
                    <Star
                        key={i}
                        className={cn(
                            'w-3 h-3',
                            i < rating
                                ? 'fill-yellow-400 text-yellow-400'
                                : 'text-gray-300'
                        )}
                    />
                ))}
                <span className="text-sm text-gray-600 ml-1">({rating})</span>
            </div>
        )
    }

    const totalPages = Math.ceil(pagination.total / limit)

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between flex-wrap gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Reviews Management</h1>
                    <p className="text-gray-600">Manage and moderate customer reviews</p>
                </div>

                <div className="flex items-center gap-2">
                    <Badge variant="outline" className="text-sm">
                        Total: {pagination.total}
                    </Badge>
                </div>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total Reviews</CardTitle>
                        <MessageSquare className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{pagination.total}</div>
                        <p className="text-xs text-muted-foreground">All time reviews</p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">5 Star Reviews</CardTitle>
                        <Star className="h-4 w-4 text-yellow-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">
                            {reviews.filter(r => r.rating === 5).length}
                        </div>
                        <p className="text-xs text-muted-foreground">This page</p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Recent Reviews</CardTitle>
                        <Calendar className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">
                            {reviews.filter(r => {
                                const reviewDate = new Date(r.createdAt)
                                const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
                                return reviewDate > weekAgo
                            }).length}
                        </div>
                        <p className="text-xs text-muted-foreground">Last 7 days</p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Average Rating</CardTitle>
                        <Star className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">
                            {reviews.length > 0
                                ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
                                : '0.0'
                            }
                        </div>
                        <p className="text-xs text-muted-foreground">This page</p>
                    </CardContent>
                </Card>
            </div>

            {/* Filters */}
            <Card>
                <CardHeader>
                    <CardTitle className="text-lg">Filters</CardTitle>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleSearch} className="flex flex-wrap items-center gap-4">
                        <div className="flex items-center gap-2">
                            <Search className="h-4 w-4 text-gray-500" />
                            <Input
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Search reviews, products, customers..."
                                className="w-80"
                            />
                        </div>

                        <Select
                            value={rating}
                            onValueChange={(v) => {
                                setRating(v === 'all' ? '' : v)
                                setPage(1)
                            }}>
                            <SelectTrigger className="w-36">
                                <SelectValue placeholder="Rating" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All Ratings</SelectItem>
                                <SelectItem value="5">5 Stars</SelectItem>
                                <SelectItem value="4">4 Stars</SelectItem>
                                <SelectItem value="3">3 Stars</SelectItem>
                                <SelectItem value="2">2 Stars</SelectItem>
                                <SelectItem value="1">1 Star</SelectItem>
                            </SelectContent>
                        </Select>

                        <Select value={sortBy} onValueChange={setSortBy}>
                            <SelectTrigger className="w-40">
                                <SelectValue placeholder="Sort By" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="createdAt">Date Created</SelectItem>
                                <SelectItem value="rating">Rating</SelectItem>
                            </SelectContent>
                        </Select>

                        <Select value={sortOrder} onValueChange={setSortOrder}>
                            <SelectTrigger className="w-32">
                                <SelectValue placeholder="Order" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="desc">Newest First</SelectItem>
                                <SelectItem value="asc">Oldest First</SelectItem>
                            </SelectContent>
                        </Select>

                        <Button type="submit" disabled={isLoading}>
                            <Filter className="h-4 w-4 mr-2" />
                            Apply
                        </Button>
                    </form>
                </CardContent>
            </Card>

            {/* Reviews Table */}
            <Card>
                <CardHeader>
                    <CardTitle>Reviews ({pagination.total})</CardTitle>
                    <CardDescription>
                        Showing {((page - 1) * limit) + 1} to {Math.min(page * limit, pagination.total)} of {pagination.total} reviews
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    {isLoading ? (
                        <div className="space-y-4">
                            {[...Array(5)].map((_, i) => (
                                <div key={i} className="flex items-center space-x-4">
                                    <Skeleton className="h-12 w-12 rounded-full" />
                                    <div className="space-y-2 flex-1">
                                        <Skeleton className="h-4 w-full" />
                                        <Skeleton className="h-4 w-3/4" />
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : error ? (
                        <div className="text-center py-8">
                            <p className="text-red-600">Failed to load reviews</p>
                        </div>
                    ) : reviews.length === 0 ? (
                        <div className="text-center py-8">
                            <MessageSquare className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                            <h3 className="text-lg font-medium text-gray-900 mb-2">No reviews found</h3>
                            <p className="text-gray-600">Try adjusting your search criteria</p>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Customer</TableHead>
                                        <TableHead>Product</TableHead>
                                        <TableHead>Rating</TableHead>
                                        <TableHead className="min-w-[300px]">Review</TableHead>
                                        <TableHead>Date</TableHead>
                                        <TableHead className="w-[80px]">Actions</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {reviews.map((review) => (
                                        <TableRow key={review._id}>
                                            <TableCell>
                                                <div className="flex items-center gap-3">
                                                    <Avatar className="h-8 w-8">
                                                        <AvatarImage src={review.user?.image} />
                                                        <AvatarFallback className="bg-teal-100 text-teal-700">
                                                            {review.user?.firstName?.charAt(0)?.toUpperCase() || 'U'}
                                                        </AvatarFallback>
                                                    </Avatar>
                                                    <div>
                                                        <p className="font-medium text-sm">
                                                            {review.user?.firstName || 'Anonymous'} {review.user?.lastName || ''}
                                                        </p>
                                                        <p className="text-xs text-gray-600">
                                                            {review.user?.email || review.user?.phoneNumber || 'No contact'}
                                                        </p>
                                                    </div>
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                <div className="flex items-center gap-3">
                                                    {review.productId?.images?.[0] && (
                                                        <img
                                                            src={review.productId.images[0].url}
                                                            alt={review.productId.name}
                                                            className="h-8 w-8 rounded object-cover"
                                                        />
                                                    )}
                                                    <div>
                                                        <p className="font-medium text-sm line-clamp-1">
                                                            {review.productId?.name || 'Product Deleted'}
                                                        </p>
                                                        <p className="text-xs text-gray-600">
                                                            {review.productId?.category || ''}
                                                        </p>
                                                    </div>
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                {renderStars(review.rating)}
                                            </TableCell>
                                            <TableCell>
                                                <p className="text-sm line-clamp-3 max-w-[300px]">
                                                    {review.review}
                                                </p>
                                            </TableCell>
                                            <TableCell>
                                                <div className="text-sm">
                                                    <p>{formatDate(review.createdAt)}</p>
                                                    {review.updatedAt !== review.createdAt && (
                                                        <p className="text-xs text-gray-500">
                                                            Updated: {formatDate(review.updatedAt)}
                                                        </p>
                                                    )}
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                <DropdownMenu>
                                                    <DropdownMenuTrigger asChild>
                                                        <Button variant="ghost" size="sm">
                                                            <MoreHorizontal className="h-4 w-4" />
                                                        </Button>
                                                    </DropdownMenuTrigger>
                                                    <DropdownMenuContent align="end">
                                                        <DropdownMenuItem
                                                            onClick={() => {
                                                                setSelectedReview(review)
                                                                setShowViewModal(true)
                                                            }}>
                                                            <Eye className="h-4 w-4 mr-2" />
                                                            View Details
                                                        </DropdownMenuItem>
                                                        <DropdownMenuItem
                                                            onClick={() => handleDeleteReview(review)}
                                                            className="text-red-600 focus:text-red-600">
                                                            <Trash2 className="h-4 w-4 mr-2" />
                                                            Delete Review
                                                        </DropdownMenuItem>
                                                    </DropdownMenuContent>
                                                </DropdownMenu>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </div>
                    )}
                </CardContent>
            </Card>

            {/* Pagination */}
            {totalPages > 1 && (
                <div className="flex items-center justify-between">
                    <p className="text-sm text-gray-700">
                        Showing {((page - 1) * limit) + 1} to {Math.min(page * limit, pagination.total)} of {pagination.total} results
                    </p>
                    <div className="flex items-center gap-2">
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setPage(page - 1)}
                            disabled={page <= 1}
                        >
                            Previous
                        </Button>
                        <div className="flex items-center gap-1">
                            {[...Array(Math.min(5, totalPages))].map((_, i) => {
                                let pageNum;
                                if (totalPages <= 5) {
                                    pageNum = i + 1;
                                } else if (page <= 3) {
                                    pageNum = i + 1;
                                } else if (page >= totalPages - 2) {
                                    pageNum = totalPages - 4 + i;
                                } else {
                                    pageNum = page - 2 + i;
                                }

                                return (
                                    <Button
                                        key={pageNum}
                                        variant={page === pageNum ? "default" : "outline"}
                                        size="sm"
                                        onClick={() => setPage(pageNum)}
                                        className="w-8 h-8 p-0"
                                    >
                                        {pageNum}
                                    </Button>
                                );
                            })}
                        </div>
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setPage(page + 1)}
                            disabled={page >= totalPages}
                        >
                            Next
                        </Button>
                    </div>
                </div>
            )}

            {/* View Review Modal */}
            <Dialog open={showViewModal} onOpenChange={setShowViewModal}>
                <DialogContent className="max-w-2xl">
                    <DialogHeader>
                        <DialogTitle>Review Details</DialogTitle>
                    </DialogHeader>
                    {selectedReview && (
                        <div className="space-y-6">
                            {/* Customer Info */}
                            <div className="flex items-center gap-4">
                                <Avatar className="h-12 w-12">
                                    <AvatarImage src={selectedReview.user?.image} />
                                    <AvatarFallback className="bg-teal-100 text-teal-700">
                                        {selectedReview.user?.firstName?.charAt(0)?.toUpperCase() || 'U'}
                                    </AvatarFallback>
                                </Avatar>
                                <div>
                                    <h3 className="font-semibold">
                                        {selectedReview.user?.firstName || 'Anonymous'} {selectedReview.user?.lastName || ''}
                                    </h3>
                                    <p className="text-sm text-gray-600">
                                        {selectedReview.user?.email || selectedReview.user?.phoneNumber || 'No contact info'}
                                    </p>
                                </div>
                            </div>

                            {/* Product Info */}
                            <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg">
                                {selectedReview.productId?.images?.[0] && (
                                    <img
                                        src={selectedReview.productId.images[0].url}
                                        alt={selectedReview.productId.name}
                                        className="h-16 w-16 rounded-lg object-cover"
                                    />
                                )}
                                <div>
                                    <h4 className="font-semibold">{selectedReview.productId?.name || 'Product Deleted'}</h4>
                                    <p className="text-sm text-gray-600">{selectedReview.productId?.category}</p>
                                </div>
                            </div>

                            {/* Rating */}
                            <div>
                                <label className="text-sm font-medium text-gray-700">Rating</label>
                                <div className="mt-1">
                                    {renderStars(selectedReview.rating)}
                                </div>
                            </div>

                            {/* Review Text */}
                            <div>
                                <label className="text-sm font-medium text-gray-700">Review</label>
                                <div className="mt-1 p-3 bg-gray-50 rounded-lg">
                                    <p className="text-sm">{selectedReview.review}</p>
                                </div>
                            </div>

                            {/* Timestamps */}
                            <div className="grid grid-cols-2 gap-4 text-sm">
                                <div>
                                    <span className="font-medium text-gray-700">Created:</span>
                                    <p>{formatDate(selectedReview.createdAt)}</p>
                                </div>
                                {selectedReview.updatedAt !== selectedReview.createdAt && (
                                    <div>
                                        <span className="font-medium text-gray-700">Last Updated:</span>
                                        <p>{formatDate(selectedReview.updatedAt)}</p>
                                    </div>
                                )}
                            </div>

                            {/* Order Info */}
                            {selectedReview.orderId && (
                                <div>
                                    <span className="font-medium text-gray-700">Order ID:</span>
                                    <p className="text-sm font-mono bg-gray-50 p-2 rounded mt-1">
                                        {selectedReview.orderId._id || selectedReview.orderId}
                                    </p>
                                </div>
                            )}
                        </div>
                    )}
                </DialogContent>
            </Dialog>

            {/* Delete Confirmation Modal */}
            <Dialog open={showDeleteModal} onOpenChange={setShowDeleteModal}>
                <DialogContent className="max-w-md">
                    <DialogHeader>
                        <DialogTitle className="text-red-600">Delete Review</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4">
                        <div className="flex justify-center">
                            <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center">
                                <Trash2 className="w-8 h-8 text-red-500" />
                            </div>
                        </div>

                        <div className="text-center space-y-2">
                            <h3 className="text-lg font-semibold">Are you sure?</h3>
                            <p className="text-gray-600">
                                This will permanently delete this review. This action cannot be undone.
                            </p>
                        </div>

                        {reviewToDelete && (
                            <div className="bg-gray-50 p-4 rounded-lg border">
                                <div className="flex items-center gap-2 mb-2">
                                    {renderStars(reviewToDelete.rating)}
                                </div>
                                <p className="text-sm text-gray-700 line-clamp-3">
                                    "{reviewToDelete.review}"
                                </p>
                                <p className="text-xs text-gray-500 mt-1">
                                    By {reviewToDelete.user?.firstName || 'Anonymous'}
                                </p>
                            </div>
                        )}

                        <div className="flex gap-3 pt-4">
                            <Button
                                variant="outline"
                                onClick={() => setShowDeleteModal(false)}
                                className="flex-1"
                                disabled={isDeleting}
                            >
                                Cancel
                            </Button>
                            <Button
                                variant="destructive"
                                onClick={confirmDelete}
                                className="flex-1"
                                disabled={isDeleting}
                            >
                                {isDeleting ? 'Deleting...' : 'Delete Review'}
                            </Button>
                        </div>
                    </div>
                </DialogContent>
            </Dialog>
        </div>
    )
}