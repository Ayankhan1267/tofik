'use client'

import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { useAvailableCoupons } from '@/hooks/useCoupons'
import useUserStore from '@/store/userStore'
import { Loader2, Tag, X, Info } from 'lucide-react'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Badge } from '@/components/ui/badge'

const CouponCard = ({ coupon, onApply }) => {
    return (
        <div className="bg-white border border-gray-200 rounded-lg p-4 space-y-3 relative overflow-hidden">
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <div className="bg-primary/10 p-2 rounded-full">
                        <Tag className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                        <div className="flex items-center gap-2 mb-1">
                            {/* <h3 className="font-bold text-gray-900 text-md">{coupon.name}</h3> */}
                             <p className="text-sm text-gray-600 font-mono bg-gray-100 px-2 py-0.5 rounded-md inline-block">
                            {coupon.code}
                        </p>
                            {coupon.displayDiscount && (
                                <Badge variant="outline" className="text-primary border-primary/50">{coupon.displayDiscount}</Badge>
                            )}
                        </div>
                       
                    </div>
                </div>
                <Button
                    size="sm"
                    className="bg-primary/90 hover:bg-primary mt-2 text-white"
                    onClick={() => onApply(coupon.code)}>
                    Apply
                </Button>
            </div>

            {coupon.description && <p className="text-sm text-gray-500">{coupon.description}</p>}

            <div className="border-t border-dashed border-gray-200 pt-3">
                <ul className="text-xs text-gray-600 space-y-1">
                    {coupon.minimumAmount > 0 && (
                        <li className="flex items-center gap-1.5">
                            <Info className="h-3 w-3" />
                            <span>Min. order of ₹{coupon.minimumAmount}</span>
                        </li>
                    )}
                    {coupon.maximumDiscount > 0 && (
                        <li className="flex items-center gap-1.5">
                            <Info className="h-3 w-3" />
                            <span>Max discount of ₹{coupon.maximumDiscount}</span>
                        </li>
                    )}
                    {coupon.expiresInText && (
                        <li className="flex items-center gap-1.5">
                            <Info className="h-3 w-3" />
                            <span>{coupon.expiresInText}</span>
                        </li>
                    )}
                </ul>
            </div>

            {coupon.tags && coupon.tags.length > 0 && (
                <div className="absolute top-2 right-2 flex flex-col gap-1 items-end">
                    {coupon.tags.map(tag => (
                        <Badge
                            key={tag}
                            variant={tag === 'EXPIRING_SOON' ? 'destructive' : 'secondary'}
                            className="text-[10px] py-0.5 px-1.5">
                            {tag.replace('_', ' ')}
                        </Badge>
                    ))}
                </div>
            )}
        </div>
    )
}

const AvailableCouponsDialog = ({ open, onClose, onApplyCoupon }) => {
    const { user } = useUserStore()
    const { data: coupons, isLoading, isError, error } = useAvailableCoupons(user?._id, {
        enabled: open, // Only fetch when the dialog is open
    })

    const handleApply = (code) => {
        onApplyCoupon(code)
        onClose()
    }

    return (
        <Dialog
            open={open}
            onOpenChange={onClose}>
            <DialogContent className="max-w-md w-full p-0">
                <DialogHeader className="p-6 pb-4">
                    <DialogTitle className="text-xl font-bold">Available Coupons</DialogTitle>
                    <DialogDescription>Select a coupon to apply it to your cart.</DialogDescription>
                </DialogHeader>

                <ScrollArea className="h-[60vh]">
                    <div className="px-6 pb-6 space-y-4">
                        {isLoading && (
                            <div className="flex items-center justify-center h-48">
                                <Loader2 className="h-8 w-8 animate-spin text-primary" />
                            </div>
                        )}
                        {isError && (
                            <div className="flex flex-col items-center justify-center h-48 text-red-600 bg-red-50 rounded-lg p-4">
                                <AlertCircle className="h-8 w-8 mb-2" />
                                <p className="font-semibold">Error loading coupons</p>
                                <p className="text-sm text-center">{error.message || 'Please try again later.'}</p>
                            </div>
                        )}
                        {!isLoading && !isError && coupons && (
                            <>
                                {coupons.length === 0 ? (
                                    <div className="flex flex-col items-center justify-center h-48 text-gray-500 bg-gray-50 rounded-lg p-4">
                                        <Tag className="h-8 w-8 mb-2" />
                                        <p className="font-semibold">No Coupons Available</p>
                                        <p className="text-sm text-center">There are no coupons available for you at the moment.</p>
                                    </div>
                                ) : (
                                    coupons.map((coupon) => (
                                        <CouponCard
                                            key={coupon._id}
                                            coupon={coupon}
                                            onApply={handleApply}
                                        />
                                    ))
                                )}
                            </>
                        )}
                    </div>
                </ScrollArea>
            </DialogContent>
        </Dialog>
    )
}

export default AvailableCouponsDialog
