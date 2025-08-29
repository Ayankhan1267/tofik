'use client'

import { useState } from 'react'
import { Star, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { cn } from '@/lib/utils'
import { useCreateReview } from '@/hooks/useReviews'
import { useIsAuthenticated } from '@/hooks/useAuth'
import { toast } from 'sonner'

const CreateReviewModal = ({ isOpen, onClose, productId, productName, productImage }) => {
    const [rating, setRating] = useState(0)
    const [hoverRating, setHoverRating] = useState(0)
    const [review, setReview] = useState('')
    
    const { mutate: createReview, isLoading } = useCreateReview()
    const { isAuthenticated, user } = useIsAuthenticated()

    const handleSubmit = (e) => {
        e.preventDefault()
        
        if (!isAuthenticated) {
            toast.error('Please login to write a review')
            return
        }

        if (user?.role !== 'user') {
            toast.error('Only customers can write reviews')
            return
        }

        if (!rating) {
            toast.error('Please select a rating')
            return
        }

        if (!review.trim()) {
            toast.error('Please write a review')
            return
        }

        createReview({
            productId,
            review: review.trim(),
            rating
        }, {
            onSuccess: () => {
                onClose()
                setRating(0)
                setReview('')
            }
        })
    }

    const handleClose = () => {
        onClose()
        setRating(0)
        setHoverRating(0)
        setReview('')
    }

    return (
        <Dialog open={isOpen} onOpenChange={handleClose}>
            <DialogContent className="max-w-md mx-auto">
                <DialogHeader>
                    <DialogTitle className="text-xl font-bold text-gray-900">
                        Write a Review
                    </DialogTitle>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="space-y-6">
                    {/* Product Info */}
                    <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                        {productImage && (
                            <img
                                src={productImage}
                                alt={productName}
                                className="w-12 h-12 object-cover rounded-lg"
                            />
                        )}
                        <div>
                            <h4 className="font-semibold text-gray-900 text-sm line-clamp-2">
                                {productName}
                            </h4>
                        </div>
                    </div>

                    {/* Rating Selection */}
                    <div className="space-y-2">
                        <label className="block text-sm font-medium text-gray-700">
                            Rating *
                        </label>
                        <div className="flex items-center gap-1">
                            {[1, 2, 3, 4, 5].map((star) => (
                                <button
                                    key={star}
                                    type="button"
                                    onClick={() => setRating(star)}
                                    onMouseEnter={() => setHoverRating(star)}
                                    onMouseLeave={() => setHoverRating(0)}
                                    className="p-1 hover:scale-110 transition-transform"
                                >
                                    <Star
                                        className={cn(
                                            'w-8 h-8 transition-colors',
                                            star <= (hoverRating || rating)
                                                ? 'fill-yellow-400 text-yellow-400'
                                                : 'text-gray-300 hover:text-yellow-200'
                                        )}
                                    />
                                </button>
                            ))}
                        </div>
                        {rating > 0 && (
                            <p className="text-sm text-gray-600">
                                You rated this product {rating} out of 5 stars
                            </p>
                        )}
                    </div>

                    {/* Review Text */}
                    <div className="space-y-2">
                        <label className="block text-sm font-medium text-gray-700">
                            Your Review *
                        </label>
                        <Textarea
                            value={review}
                            onChange={(e) => setReview(e.target.value)}
                            placeholder="Tell others about your experience with this product..."
                            rows={4}
                            maxLength={500}
                            className="resize-none"
                        />
                        <div className="text-right">
                            <span className={cn(
                                'text-xs',
                                review.length > 450 ? 'text-red-500' : 'text-gray-500'
                            )}>
                                {review.length}/500
                            </span>
                        </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex gap-3 pt-4">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={handleClose}
                            className="flex-1"
                            disabled={isLoading}
                        >
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            className="flex-1 bg-teal-500 hover:bg-teal-600"
                            disabled={isLoading || !rating || !review.trim()}
                        >
                            {isLoading ? 'Submitting...' : 'Submit Review'}
                        </Button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    )
}

export default CreateReviewModal