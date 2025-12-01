'use client'
import { Star, ChevronLeft, ChevronRight } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { cn } from '@/lib/utils'
import { useState } from 'react'
import { useProductReviews } from '@/hooks/useReviews'
import { useIsAuthenticated } from '@/hooks/useAuth'
import CreateReviewModal from './CreateReviewModal'
import EditReviewModal from './EditReviewModal'
import DeleteReviewModal from './DeleteReviewModal'
import ReviewItem from './ReviewItem'
import { Skeleton } from '@/components/ui/skeleton'
import { toast } from 'sonner'
const CustomerReviews = ({ productId, productName, productImage }) => {
    const [currentPage, setCurrentPage] = useState(1)
    const [showCreateModal, setShowCreateModal] = useState(false)
    const [showEditModal, setShowEditModal] = useState(false)
    const [showDeleteModal, setShowDeleteModal] = useState(false)
    const [editingReview, setEditingReview] = useState(null)
    const [deletingReview, setDeletingReview] = useState(null)
    const reviewsPerPage = 5

    const { isAuthenticated, user } = useIsAuthenticated()

    // Fetch product reviews
    const { data: reviewsResponse, isLoading, error } = useProductReviews(productId, {
        page: currentPage,
        limit: reviewsPerPage,
        sortBy: 'createdAt',
        sortOrder: 'desc'
    })

    const reviewsData = reviewsResponse?.data?.reviews || []
    const totalReviews = reviewsResponse?.data?.pagination?.total || 0
    const totalPages = reviewsResponse?.data?.pagination?.totalPages || 1
    const averageRating = reviewsResponse?.data?.averageRating || 0
    const ratingDistribution = reviewsResponse?.data?.ratingDistribution || {
        1: 0,
        2: 0,
        3: 0,
        4: 0,
        5: 0
    }

    const startIndex = (currentPage - 1) * reviewsPerPage
    const endIndex = Math.min(startIndex + reviewsPerPage, totalReviews)
    const currentReviews = reviewsData

    const goToPage = (page) => {
        setCurrentPage(page)
        document.getElementById('reviews-section')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }

    const handleWriteReview = () => {
        if (!isAuthenticated) {
            toast.error('Please login to write a review')
            return
        }

        if (user?.role !== 'user') {
            toast.error('Only customers can write reviews')
            return
        }

        setShowCreateModal(true)
    }

    const handleEditReview = (review) => {
        setEditingReview(review)
        setShowEditModal(true)
    }

    const handleCloseEditModal = () => {
        setShowEditModal(false)
        setEditingReview(null)
    }

    const handleDeleteReview = (review) => {
        setDeletingReview(review)
        setShowDeleteModal(true)
    }

    const handleCloseDeleteModal = () => {
        setShowDeleteModal(false)
        setDeletingReview(null)
    }

    // Loading state
    if (isLoading) {
        return (
            <div id="reviews-section" className="mb-4 lg:mb-12">
                <div className="text-center mb-8 lg:mb-10">
                    <h2 className="text-2xl lg:text-3xl font-bold text-gray-900 mb-3">Our Happy Customers</h2>
                </div>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">
                    <div className="space-y-6">
                        <Skeleton className="h-20 w-full" />
                        <Skeleton className="h-32 w-full" />
                        <Skeleton className="h-10 w-32" />
                    </div>
                    <div className="space-y-4">
                        {[...Array(3)].map((_, i) => (
                            <Skeleton key={i} className="h-24 w-full" />
                        ))}
                    </div>
                </div>
            </div>
        )
    }

    // Error state
    if (error) {
        return (
            <div id="reviews-section" className="mb-12 lg:mb-16">
                <div className="text-center">
                    <h2 className="text-2xl lg:text-3xl font-bold text-gray-900 mb-3">Customer Reviews</h2>
                    <p className="text-gray-600">Unable to load reviews at this time.</p>
                </div>
            </div>
        )
    }

    return (
        <div id="reviews-section" className="mb-4 lg:mb-16">
            <div className="text-center mb-4 lg:mb-10">
                <h2 className="text-2xl lg:text-3xl font-bold text-gray-900 mb-3">Our Happy Customers</h2>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 lg:gap-12">
                {/* Rating Overview */}
                <div className="space-y-6">
                    <div className="text-center lg:text-left">
                        <div className="flex items-center justify-center lg:justify-start gap-2 mb-2">
                            <span className="text-4xl lg:text-5xl font-bold text-gray-900">
                                {totalReviews > 0 ? averageRating.toFixed(1) : '0'}
                            </span>
                            <div className="flex">
                                {[...Array(5)].map((_, i) => (
                                    <Star
                                        key={i}
                                        className={cn(
                                            'w-5 h-5 lg:w-6 lg:h-6',
                                            i < Math.floor(averageRating) && totalReviews > 0
                                                ? 'fill-yellow-400 text-yellow-400'
                                                : 'text-gray-300'
                                        )}
                                    />
                                ))}
                            </div>
                        </div>
                        <p className="text-gray-600 text-sm lg:text-base">
                            {totalReviews > 0 ? `${averageRating.toFixed(1)} out of ${totalReviews.toLocaleString()} Customer Rating${totalReviews !== 1 ? 's' : ''}` : 'No reviews yet'}
                        </p>
                    </div>

                    <div className="space-y-3">
                        {[5, 4, 3, 2, 1].map((rating) => {
                            const count = ratingDistribution[rating]
                            const percentage = totalReviews > 0 ? Math.round((count / totalReviews) * 100) : 0

                            return (
                                <div key={rating} className="flex items-center gap-3">
                                    <div className="flex items-center gap-1 min-w-[60px]">
                                        <span className="text-sm font-medium text-gray-700">{rating}</span>
                                        <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                                    </div>
                                    <div className="flex-1">
                                        <Progress
                                            value={percentage}
                                            className="h-2 bg-gray-200"
                                        />
                                    </div>
                                    <span className="text-sm font-medium text-gray-700 min-w-[35px] text-right">
                                        {percentage}%
                                    </span>
                                </div>
                            )
                        })}
                    </div>

                    <Button
                        variant="outline"
                        onClick={handleWriteReview}
                        className="w-full lg:w-auto bg-teal-500 hover:bg-teal-600 text-white border-teal-500 hover:border-teal-600"
                    >
                        Write A Review
                    </Button>
                </div>

                {/* Reviews List */}
                <div className="space-y-4 lg:space-y-6">
                    {totalReviews === 0 ? (
                        <div className="text-center py-6 md:py-12">
                            <div className="text-gray-400 mb-4">
                                <Star className="w-16 h-16 mx-auto mb-4" />
                            </div>
                            <h3 className="text-lg font-semibold text-gray-900 mb-2">No reviews yet</h3>
                            <p className="text-gray-600 mb-4">Be the first to review this product!</p>
                            <Button
                                onClick={handleWriteReview}
                                className="bg-teal-500 hover:bg-teal-600"
                            >
                                Write First Review
                            </Button>
                        </div>
                    ) : (
                        currentReviews.map((review) => (
                            <ReviewItem
                                key={review._id}
                                review={review}
                                showActions={true}
                                showProductInfo={false}
                                onEdit={handleEditReview}
                                onDelete={handleDeleteReview}
                            />
                        ))
                    )}

                    {/* Pagination */}
                    {totalReviews > 0 && totalPages > 1 && (
                        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-6">
                            <p className="text-sm text-gray-600">
                                Showing {startIndex + 1} - {endIndex} of {totalReviews} reviews
                            </p>

                            <div className="flex items-center gap-2">
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => goToPage(currentPage - 1)}
                                    disabled={currentPage === 1}
                                    className="h-8 w-8 p-0"
                                >
                                    <ChevronLeft className="h-4 w-4" />
                                </Button>

                                <div className="flex gap-1">
                                    {[...Array(totalPages)].map((_, index) => {
                                        const page = index + 1
                                        return (
                                            <Button
                                                key={page}
                                                variant={currentPage === page ? "default" : "outline"}
                                                size="sm"
                                                onClick={() => goToPage(page)}
                                                className={cn(
                                                    "h-8 w-8 p-0 text-sm",
                                                    currentPage === page
                                                        ? "bg-teal-500 hover:bg-teal-600 text-white border-teal-500"
                                                        : "hover:bg-gray-50"
                                                )}
                                            >
                                                {page}
                                            </Button>
                                        )
                                    })}
                                </div>

                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => goToPage(currentPage + 1)}
                                    disabled={currentPage === totalPages}
                                    className="h-8 w-8 p-0"
                                >
                                    <ChevronRight className="h-4 w-4" />
                                </Button>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            <CreateReviewModal
                isOpen={showCreateModal}
                onClose={() => setShowCreateModal(false)}
                productId={productId}
                productName={productName}
                productImage={productImage}
            />

            <EditReviewModal
                isOpen={showEditModal}
                onClose={handleCloseEditModal}
                review={editingReview}
                productName={productName}
                productImage={productImage}
            />

            <DeleteReviewModal
                isOpen={showDeleteModal}
                onClose={handleCloseDeleteModal}
                review={deletingReview}
                productName={productName}
            />
        </div>
    )
}

export default CustomerReviews