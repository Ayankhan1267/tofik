'use client'

import { useState } from 'react'
import { Star, MoreVertical, Edit2, Trash2 } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import { cn } from '@/lib/utils'
import { useDeleteReview } from '@/hooks/useReviews'
import { useIsAuthenticated } from '@/hooks/useAuth'

const ReviewItem = ({
    review,
    showActions = false,
    onEdit,
    onDelete,
    showProductInfo = false
}) => {
    const [showFullText, setShowFullText] = useState(false)
    const { mutate: deleteReview, isLoading: isDeleting } = useDeleteReview()
    const { user } = useIsAuthenticated()

    const formatDate = (dateString) => {
        const date = new Date(dateString)
        const now = new Date()
        const diffTime = Math.abs(now - date)
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))

        if (diffDays < 30) {
            return `${diffDays} days ago`
        } else if (diffDays < 365) {
            const months = Math.floor(diffDays / 30)
            return `${months} month${months > 1 ? 's' : ''} ago`
        } else {
            const years = Math.floor(diffDays / 365)
            return `${years} year${years > 1 ? 's' : ''} ago`
        }
    }

    const handleDelete = () => {
        if (onDelete) {
            onDelete(review)
        } else {
            // Fallback to direct deletion if no onDelete handler
            if (confirm('Are you sure you want to delete this review?')) {
                deleteReview(review._id)
            }
        }
    }

    // Check ownership - handle different possible ID field names
    const userId = user?._id || user?.id
    const reviewUserId = review.user?._id || review.user?.id
    const isOwner = userId && reviewUserId && userId === reviewUserId
    const reviewText = review.review || ''
    const isLongText = reviewText.length > 200
    const displayText = isLongText && !showFullText
        ? reviewText.substring(0, 200) + '...'
        : reviewText

    return (
        <div className="border-b border-gray-100 pb-4 lg:pb-6 last:border-b-0">
            {/* Product Info (for user reviews page) */}
            {showProductInfo && review.productId && (
                <div className="flex items-center gap-3 mb-3 p-3 bg-gray-50 rounded-lg">
                    {review.productId.images?.[0] && (
                        <img
                            src={review.productId.images[0].url}
                            alt={review.productId.name}
                            className="w-12 h-12 object-cover rounded-lg"
                        />
                    )}
                    <div>
                        <h4 className="font-semibold text-gray-900 text-sm">
                            {review.productId.name}
                        </h4>
                        <p className="text-xs text-gray-600">
                            {review.productId.category}
                        </p>
                    </div>
                </div>
            )}
            <div className="flex items-start justify-between gap-3">
                <div className="flex-1">
                    {/* Rating */}
                    <div className="flex items-center gap-3 mb-3">
                        <div className="flex">
                            {[...Array(5)].map((_, i) => (
                                <Star
                                    key={i}
                                    className={cn(
                                        'w-4 h-4',
                                        i < review.rating
                                            ? 'fill-yellow-400 text-yellow-400'
                                            : 'text-gray-300'
                                    )}
                                />
                            ))}
                        </div>
                        <span className="text-sm font-medium text-gray-700">
                            {review.rating}/5
                        </span>
                    </div>

                    {/* Review Text */}
                    <p className="text-gray-700 text-sm lg:text-base leading-relaxed mb-3">
                        {displayText}
                        {isLongText && (
                            <button
                                onClick={() => setShowFullText(!showFullText)}
                                className="text-teal-600 hover:text-teal-700 ml-2 text-sm font-medium"
                            >
                                {showFullText ? 'Show less' : 'Read more'}
                            </button>
                        )}
                    </p>

                    {/* Review Meta */}
                    <div className="flex flex-col sm:flex-row sm:items-center gap-2 text-xs lg:text-sm text-gray-600">
                        <div className="flex items-center gap-2 flex-wrap">
                            <span>{formatDate(review.createdAt)}</span>
                            <span className="text-gray-400">•</span>
                            <span>
                                By {review.user?.firstName || 'Anonymous'} {review.user?.lastName ? review.user.lastName.charAt(0) + '.' : ''}
                            </span>
                            <span className="text-gray-400">•</span>
                            <Badge variant="outline" className="text-xs px-2 py-0.5 bg-green-50 text-green-700 border-green-200">
                                VERIFIED BUYER
                            </Badge>
                        </div>
                    </div>
                </div>

                {/* Actions Menu - Only show for authenticated users who own this review */}
                {showActions && isOwner && user && (
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button
                                variant="ghost"
                                size="sm"
                                className="h-8 w-8 p-0"
                                disabled={isDeleting}
                            >
                                <MoreVertical className="h-4 w-4" />
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                            <DropdownMenuItem
                                onClick={() => onEdit?.(review)}
                                className="cursor-pointer"
                            >
                                <Edit2 className="h-4 w-4 mr-2" />
                                Edit Review
                            </DropdownMenuItem>
                            <DropdownMenuItem
                                onClick={handleDelete}
                                className="cursor-pointer text-red-600 focus:text-red-600"
                                disabled={isDeleting}
                            >
                                <Trash2 className="h-4 w-4 mr-2" />
                                {isDeleting ? 'Deleting...' : 'Delete Review'}
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                )}
            </div>
        </div>
    )
}

export default ReviewItem