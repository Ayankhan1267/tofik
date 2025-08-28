'use client'

import { Trash2, AlertTriangle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { useDeleteReview } from '@/hooks/useReviews'

const DeleteReviewModal = ({ isOpen, onClose, review, productName }) => {
    const { mutate: deleteReview, isLoading } = useDeleteReview()

    const handleDelete = () => {
        deleteReview(review._id, {
            onSuccess: () => {
                onClose()
            }
        })
    }

    const handleClose = () => {
        if (!isLoading) {
            onClose()
        }
    }

    return (
        <Dialog open={isOpen} onOpenChange={handleClose}>
            <DialogContent className="max-w-md mx-auto">
                <DialogHeader>
                    <DialogTitle className="text-xl font-bold text-red-600 flex items-center gap-2">
                        <Trash2 className="w-6 h-6" />
                        Delete Review
                    </DialogTitle>
                </DialogHeader>

                <div className="space-y-4">
                    {/* Warning Icon */}
                    <div className="flex justify-center">
                        <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center">
                            <AlertTriangle className="w-8 h-8 text-red-500" />
                        </div>
                    </div>

                    {/* Confirmation Message */}
                    <div className="text-center space-y-2">
                        <h3 className="text-lg font-semibold text-gray-900">
                            Are you sure?
                        </h3>
                        <p className="text-gray-600">
                            This will permanently delete your review for "{productName}". This action cannot be undone.
                        </p>
                    </div>

                    {/* Review Preview */}
                    {review && (
                        <div className="bg-gray-50 p-4 rounded-lg border">
                            <div className="flex items-center gap-2 mb-2">
                                <div className="flex">
                                    {[...Array(5)].map((_, i) => (
                                        <div
                                            key={i}
                                            className={`w-4 h-4 ${
                                                i < review.rating
                                                    ? 'text-yellow-400 fill-current'
                                                    : 'text-gray-300'
                                            }`}
                                        >
                                            ★
                                        </div>
                                    ))}
                                </div>
                                <span className="text-sm text-gray-600">
                                    {review.rating}/5
                                </span>
                            </div>
                            <p className="text-sm text-gray-700 line-clamp-3">
                                {review.review}
                            </p>
                        </div>
                    )}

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
                            onClick={handleDelete}
                            className="flex-1 bg-red-600 hover:bg-red-700 text-white"
                            disabled={isLoading}
                        >
                            {isLoading ? (
                                <div className="flex items-center gap-2">
                                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                    Deleting...
                                </div>
                            ) : (
                                <>
                                    <Trash2 className="w-4 h-4 mr-2" />
                                    Delete Review
                                </>
                            )}
                        </Button>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    )
}

export default DeleteReviewModal