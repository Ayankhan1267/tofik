'use client'

import { useAvailableCoupons, useApplyCoupon } from '@/hooks/useCoupons'
import Image from 'next/image'
import { LoginModal } from '@/components/auth'
import { toast } from 'sonner'
import AvailableCouponsDialog from './AvailableCouponsDialog'
import { useRouter } from 'next/navigation'
import useUserStore from '@/store/userStore'
import useCartStore from '@/store/cartStore'
import { useEffect, useState } from 'react'
import { Sheet, SheetContent } from '../ui/sheet'
import { AlertCircle, ArrowRight, CheckCircle, Gift, Loader2, Minus, Plus, ShieldCheck, ShoppingBag, Tag, Trash2, Truck, X } from 'lucide-react'
import { Input } from '../ui/input'
import { Button } from '../ui/button'

const CartSidebar = ({ isOpen, onClose }) => {
    const router = useRouter()
    const { user } = useUserStore()
    const {
        items,
        totalPrice,
        updateQuantity,
        removeFromCart,
        appliedCoupon,
        couponDiscount,
        couponCode,
        applyCoupon,
        removeCoupon,
        getFinalTotal
    } = useCartStore()

    const { data: availableCoupons } = useAvailableCoupons(user?._id, {
        enabled: isOpen,
    });

    const { isAuthenticated } = useUserStore()
    const applyCouponMutation = useApplyCoupon()

    const [couponInput, setCouponInput] = useState('')
    const [couponError, setCouponError] = useState('')
    const [showLoginModal, setShowLoginModal] = useState(false)
    const [showCouponsDialog, setShowCouponsDialog] = useState(false)

    const { subtotal, shipping, finalTotal } = getFinalTotal()

    useEffect(() => {
        if (isOpen) {
            setCouponError('')
        }
    }, [isOpen])

    const handleQuantityChange = (productId, selectedSize, variantId, newQuantity) => {
        updateQuantity(productId, selectedSize, variantId, newQuantity)
    }

    const handleRemoveItem = (productId, selectedSize, variantId) => {
        removeFromCart(productId, selectedSize, variantId)
    }

    const handleProceed = () => {
        if (!isAuthenticated) {
            setShowLoginModal(true)
            return
        }
        onClose()
        router.push('/checkout')
    }

    const handleLoginSuccess = () => {
        setShowLoginModal(false)
        onClose()
        router.push('/checkout')
    }

    const handleClose = () => {
        setCouponError('')
        onClose()
    }

    const handleApplyCoupon = async (codeToApply) => {
        const code = (codeToApply || couponInput.trim()).toUpperCase();
        if (!code) {
            setCouponError('Please enter a coupon code')
            toast.error('Enter coupon code')
            return
        }
        if (items.length === 0) {
            setCouponError('Your cart is empty')
            toast.error('Cart empty')
            return
        }
        setCouponError('')
        try {
            const productIds = items.map((item) => item.id)
            const orderAmount = totalPrice
            const result = await applyCouponMutation.mutateAsync({
                code,
                orderAmount,
                userId: user?._id,
                productIds
            })
            if (result.success) {
                const fullCoupon = availableCoupons?.find(c => c.code === code);
                const displayDiscount = fullCoupon?.displayDiscount;
                applyCoupon(result.data, displayDiscount);
                setCouponInput('')
                toast.success('Coupon applied!')
            }
        } catch (error) {
            const errorMessage = error.message || 'Failed to apply coupon'
            setCouponError(errorMessage)
        }
    }

    const handleApplyFromDialog = (code) => {
        setCouponInput(code)
        setTimeout(() => handleApplyCoupon(code), 0)
    }

    const handleRemoveCoupon = () => {
        removeCoupon()
        setCouponError('')
        toast.success('Coupon removed')
    }

    const handleBackToCart = () => {
        setCurrentStep('cart')
        setCouponError('')
    }


    return (
        <>
            <Sheet open={isOpen} onOpenChange={handleClose}>
                <SheetContent className="w-full sm:max-w-md p-0 flex flex-col">
                    <>
                        {/* Header */}
                            <div className="bg-gradient-to-r from-[#0197a6] to-[#017d89] px-5 py-4 flex items-center justify-between flex-shrink-0">
                                <div className="flex items-center gap-2.5">
                                    <div className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center">
                                        <ShoppingBag className="w-4 h-4 text-white" />
                                    </div>
                                    <div>
                                        <h2 className="text-white font-bold text-base leading-tight">Your Cart</h2>
                                        <p className="text-white/70 text-xs">{items.length} {items.length === 1 ? 'item' : 'items'}</p>
                                    </div>
                                </div>
                                <button onClick={handleClose} className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center hover:bg-white/30 transition-colors">
                                    <X className="w-4 h-4 text-white" />
                                </button>
                            </div>

                            {/* Free gift / prepaid offer strip */}
                            {items.length > 0 && (
                                <div className="bg-amber-50 border-b border-amber-100 px-5 py-2.5 flex items-center gap-2 flex-shrink-0">
                                    <Gift className="w-4 h-4 text-amber-600 flex-shrink-0" />
                                    <p className="text-xs font-medium text-amber-800">
                                        🎉 <strong>FREE GIFT</strong> on prepaid orders above ₹499 — switch to online payment!
                                    </p>
                                </div>
                            )}

                            <div className="flex-1 overflow-y-auto">
                                {items.length === 0 ? (
                                    <div className="flex flex-col items-center justify-center h-64 text-gray-400 px-6">
                                        <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                                            <ShoppingBag className="w-8 h-8 text-gray-300" />
                                        </div>
                                        <p className="text-base font-semibold text-gray-500 mb-1">Your cart is empty</p>
                                        <p className="text-sm text-gray-400 text-center">Add some products to get started</p>
                                    </div>
                                ) : (
                                    <div className="px-4 py-3 space-y-3">
                                        {/* Cart Items */}
                                        {items.map((item) => (
                                            <div key={`${item.id}-${item.selectedSize}-${item.variantId}`} className="bg-white rounded-xl border border-gray-100 p-3 shadow-sm">
                                                <div className="flex gap-3">
                                                    <div className="w-16 h-16 bg-gradient-to-br from-teal-50 to-emerald-100 rounded-lg overflow-hidden flex-shrink-0">
                                                        {item.image ? (
                                                            <Image src={item.image} alt={item.name} width={64} height={64} className="w-full h-full object-cover" />
                                                        ) : (
                                                            <div className="w-full h-full flex items-center justify-center text-2xl">🌿</div>
                                                        )}
                                                    </div>
                                                    <div className="flex-1 min-w-0">
                                                        <div className="flex items-start justify-between gap-2">
                                                            <h3 className="font-semibold text-gray-900 text-sm leading-snug line-clamp-2">{item.name}</h3>
                                                            <button onClick={() => handleRemoveItem(item.id, item.selectedSize, item.variantId)} className="text-gray-300 hover:text-red-400 transition-colors flex-shrink-0 mt-0.5">
                                                                <Trash2 className="w-3.5 h-3.5" />
                                                            </button>
                                                        </div>
                                                        <p className="text-gray-400 text-xs mt-0.5 mb-2">{item.selectedSize}</p>
                                                        <div className="flex items-center justify-between">
                                                            <div className="flex items-center border border-gray-200 rounded-lg overflow-hidden">
                                                                <button
                                                                    onClick={() => handleQuantityChange(item.id, item.selectedSize, item.variantId, item.quantity - 1)}
                                                                    className="w-7 h-7 flex items-center justify-center hover:bg-gray-50 text-gray-500 disabled:opacity-30"
                                                                    disabled={item.quantity <= 1}>
                                                                    <Minus className="w-3 h-3" />
                                                                </button>
                                                                <span className="w-7 h-7 flex items-center justify-center text-sm font-semibold text-gray-800 bg-gray-50">
                                                                    {item.quantity}
                                                                </span>
                                                                <button
                                                                    onClick={() => handleQuantityChange(item.id, item.selectedSize, item.variantId, item.quantity + 1)}
                                                                    className="w-7 h-7 flex items-center justify-center hover:bg-gray-50 text-gray-500">
                                                                    <Plus className="w-3 h-3" />
                                                                </button>
                                                            </div>
                                                            <p className="font-bold text-gray-900 text-sm">₹{item.price * item.quantity}</p>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}

                                        {/* Free shipping progress */}
                                        {shipping > 0 && (
                                            <div className="bg-blue-50 rounded-xl p-3 border border-blue-100">
                                                <div className="flex items-center gap-2 mb-2">
                                                    <Truck className="w-4 h-4 text-blue-500" />
                                                    <p className="text-xs font-medium text-blue-700">
                                                        Add <strong>₹{499 - subtotal}</strong> more for FREE shipping!
                                                    </p>
                                                </div>
                                                <div className="w-full bg-blue-200 rounded-full h-1.5">
                                                    <div
                                                        className="bg-blue-500 h-1.5 rounded-full transition-all duration-500"
                                                        style={{ width: `${Math.min((subtotal / 499) * 100, 100)}%` }}
                                                    />
                                                </div>
                                            </div>
                                        )}

                                        {/* Coupon Section */}
                                        <div className="bg-white rounded-xl border border-gray-100 p-3 shadow-sm">
                                            <div className="flex items-center gap-2 mb-2.5">
                                                <Tag className="w-4 h-4 text-[#0197a6]" />
                                                <span className="text-sm font-semibold text-gray-800">Apply Coupon</span>
                                            </div>
                                            {appliedCoupon ? (
                                                <div className="bg-green-50 border border-green-200 rounded-lg p-3 flex items-center justify-between">
                                                    <div className="flex items-center gap-2">
                                                        <CheckCircle className="h-4 w-4 text-green-600 flex-shrink-0" />
                                                        <div>
                                                            <p className="text-sm font-semibold text-green-800">
                                                                {appliedCoupon.name}
                                                                {appliedCoupon.displayDiscount && (
                                                                    <span className="ml-1.5 text-xs bg-green-100 text-green-700 px-1.5 py-0.5 rounded-full">{appliedCoupon.displayDiscount}</span>
                                                                )}
                                                            </p>
                                                            <p className="text-xs text-green-600">You saved ₹{couponDiscount} 🎉</p>
                                                        </div>
                                                    </div>
                                                    <button onClick={handleRemoveCoupon} className="text-green-500 hover:text-green-700">
                                                        <X className="h-4 w-4" />
                                                    </button>
                                                </div>
                                            ) : (
                                                <div className="space-y-2">
                                                    <div className="flex gap-2">
                                                        <Input
                                                            placeholder="Enter coupon code"
                                                            value={couponInput}
                                                            onChange={(e) => { setCouponInput(e.target.value); setCouponError('') }}
                                                            className="flex-1 h-9 text-sm rounded-lg border-gray-200 uppercase"
                                                            disabled={applyCouponMutation.isPending}
                                                        />
                                                        <Button
                                                            onClick={() => handleApplyCoupon()}
                                                            disabled={applyCouponMutation.isPending || !couponInput.trim()}
                                                            className="bg-[#0197a6] hover:bg-[#017d89] text-white h-9 px-4 rounded-lg text-sm">
                                                            {applyCouponMutation.isPending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : 'Apply'}
                                                        </Button>
                                                    </div>
                                                    <button
                                                        className="text-[#0197a6] text-xs font-medium hover:underline"
                                                        onClick={() => setShowCouponsDialog(true)}
                                                    >
                                                        View available coupons →
                                                    </button>
                                                    {couponError && (
                                                        <div className="flex items-center gap-2 p-2.5 bg-red-50 border border-red-200 rounded-lg">
                                                            <AlertCircle className="h-3.5 w-3.5 text-red-500 flex-shrink-0" />
                                                            <p className="text-xs text-red-600">{couponError}</p>
                                                        </div>
                                                    )}
                                                </div>
                                            )}
                                        </div>

                                        {/* Price Summary */}
                                        <div className="bg-white rounded-xl border border-gray-100 p-3 shadow-sm">
                                            <h3 className="font-bold text-gray-900 text-sm mb-3">Price Details</h3>
                                            <div className="space-y-2">
                                                <div className="flex justify-between text-sm text-gray-600">
                                                    <span>MRP ({items.length} items)</span>
                                                    <span>₹{totalPrice}</span>
                                                </div>
                                                {appliedCoupon && (
                                                    <div className="flex justify-between text-sm text-green-600 font-medium">
                                                        <span>Coupon Discount</span>
                                                        <span>−₹{couponDiscount}</span>
                                                    </div>
                                                )}
                                                <div className="flex justify-between text-sm text-gray-600">
                                                    <span>Shipping</span>
                                                    <span className={shipping === 0 ? 'text-green-600 font-medium' : ''}>
                                                        {shipping === 0 ? '🚚 Free' : `₹${shipping}`}
                                                    </span>
                                                </div>
                                                <div className="border-t border-dashed border-gray-200 pt-2 flex justify-between font-bold text-base text-gray-900">
                                                    <span>Total</span>
                                                    <span>₹{finalTotal}</span>
                                                </div>
                                                {couponDiscount > 0 && (
                                                    <p className="text-xs text-green-600 font-medium text-right">You're saving ₹{couponDiscount}!</p>
                                                )}
                                            </div>
                                        </div>

                                        {/* Trust badges */}
                                        <div className="flex items-center justify-center gap-4 py-1">
                                            <div className="flex items-center gap-1.5 text-xs text-gray-400">
                                                <ShieldCheck className="w-3.5 h-3.5 text-green-500" />
                                                Secure Checkout
                                            </div>
                                            <div className="flex items-center gap-1.5 text-xs text-gray-400">
                                                <Truck className="w-3.5 h-3.5 text-[#0197a6]" />
                                                Fast Delivery
                                            </div>
                                            <div className="flex items-center gap-1.5 text-xs text-gray-400">
                                                <CheckCircle className="w-3.5 h-3.5 text-amber-500" />
                                                100% Natural
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* Bottom CTA */}
                            {items.length > 0 && (
                                <div className="border-t bg-white p-4 flex-shrink-0">
                                    <div className="flex items-center justify-between mb-3">
                                        <div>
                                            <p className="text-xl font-bold text-gray-900">₹{finalTotal}</p>
                                            {couponDiscount > 0 && (
                                                <p className="text-xs text-green-600">Saved ₹{couponDiscount}</p>
                                            )}
                                        </div>
                                        <p className="text-xs text-gray-400">{items.length} item{items.length > 1 ? 's' : ''}</p>
                                    </div>
                                    <button
                                        onClick={handleProceed}
                                        className="w-full bg-[#0197a6] hover:bg-[#017d89] text-white font-bold py-3.5 rounded-full flex items-center justify-center gap-2 transition-all hover:shadow-lg text-base"
                                    >
                                        Proceed to Checkout
                                        <ArrowRight className="w-4 h-4" />
                                    </button>
                                </div>
                            )}
                    </>

                </SheetContent>
            </Sheet>

            <LoginModal
                isOpen={showLoginModal}
                onClose={() => setShowLoginModal(false)}
                onLogin={handleLoginSuccess}
            />

            <AvailableCouponsDialog
                open={showCouponsDialog}
                onClose={() => setShowCouponsDialog(false)}
                onApplyCoupon={handleApplyFromDialog}
            />
        </>
    )
}

export default CartSidebar
