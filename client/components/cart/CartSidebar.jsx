'use client'

import { useAvailableCoupons, useApplyCoupon } from '@/hooks/useCoupons'
import Image from 'next/image'
import AddressSelection from './AddressSelection'
import UserInfoForm from './UserInfoForm'
import { LoginModal } from '@/components/auth'
import usePayment from '@/hooks/usePayment'
import { toast } from 'sonner'
import AvailableCouponsDialog from './AvailableCouponsDialog'
import { Badge } from '../ui/badge'
import { useRouter } from 'next/navigation'
import useUserStore from '@/store/userStore'
import useCartStore from '@/store/cartStore'
import { useEffect, useState } from 'react'
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '../ui/sheet'
import { AlertCircle, ArrowLeft, ArrowRight, CheckCircle, Loader2, LogIn, Minus, Plus, ShieldX, Trash2, X } from 'lucide-react'
import { Input } from '../ui/input'
import { Button } from '../ui/button'
import { Separator } from '../ui/separator'

const CartSidebar = ({ isOpen, onClose }) => {
    const router = useRouter()
    const { user } = useUserStore()
    const {
        items,
        totalPrice,
        updateQuantity,
        removeFromCart,
        clearCart,
        appliedCoupon,
        couponDiscount,
        couponCode,
        applyCoupon,
        removeCoupon,
        getFinalTotal
    } = useCartStore()

    const { data: availableCoupons } = useAvailableCoupons(user?._id, {
        enabled: isOpen, // Only fetch when cart is open to be efficient
    });

    const { isAuthenticated, isLoading } = useUserStore()
    const { processPayment, isProcessing, isCreatingOrder } = usePayment()
    const applyCouponMutation = useApplyCoupon()

    const [currentStep, setCurrentStep] = useState('cart')
    const [couponInput, setCouponInput] = useState('')
    const [couponError, setCouponError] = useState('')
    const [showLoginModal, setShowLoginModal] = useState(false)
    const [showCouponsDialog, setShowCouponsDialog] = useState(false)
    const [selectedAddress, setSelectedAddress] = useState(null)

    // Get final totals including shipping and COD charges
    const { subtotal, shipping, codCharges, finalTotal } = getFinalTotal()

    // Reset to cart step whenever cart is opened
    useEffect(() => {
        if (isOpen) {
            setCurrentStep('cart')
            setCouponError('')
        }
    }, [isOpen])

    const handleQuantityChange = (productId, selectedSize, variantId, newQuantity) => {
        updateQuantity(productId, selectedSize, variantId, newQuantity)
    }

    const handleRemoveItem = (productId, selectedSize, variantId) => {
        removeFromCart(productId, selectedSize, variantId)
    }

    // Check if user information is complete
    const isUserInfoComplete = () => {
        return user && user.firstName && user.lastName && user.email
    }

    const handleProceed = () => {
        if (!isAuthenticated) {
            setCurrentStep('login-required')
            return
        }

        if (!isUserInfoComplete()) {
            setCurrentStep('user-info')
            return
        }

        setCurrentStep('address')
    }

    const handleLogin = () => {
        setShowLoginModal(true)
    }

    const handleLoginSuccess = () => {
        setShowLoginModal(false)
        // Small delay to allow login state to update
        setTimeout(() => {
            // Check if user info is complete before going to address
            if (!isUserInfoComplete()) {
                setCurrentStep('user-info')
            } else {
                setCurrentStep('address')
            }
        }, 100)
    }

    const handleUserInfoContinue = () => {
        setCurrentStep('address')
    }

    const handleAddressSubmit = async (addressData) => {
        try {
            // Prepare order data
            const orderData = {
                items: items,
                type: 'one_time', // or 'subscription' based on user selection
                shippingAddress: {
                    // Map the address fields to match API expectations
                    street: addressData.street,
                    city: addressData.city,
                    state: addressData.state,
                    pincode: addressData.pincode,
                    country: addressData.country || 'India',
                    name: addressData.name, // This will be mapped to contactName in transformOrderData
                    phone: user.phoneNumber, // This will be mapped to contactPhone in transformOrderData
                    email: addressData.email,
                    landmark: addressData.landmark || '',
                    deliveryInstructions: '' // Optional field
                },
                couponCode: appliedCoupon?.code,
                paymentMethod: addressData.paymentMethod || 'razorpay',
                notes: {
                    customer: '' // Optional field
                }
            }

            onClose()

            await processPayment(orderData, {
                onSuccess: () => {
                    clearCart()
                }
            })
        } catch (error) {
            console.error('Order flow failed:', error)
        }
    }

    // Reset to cart step when modal is closed
    const handleClose = () => {
        setCurrentStep('cart')
        setCouponError('')
        onClose()
    }

    // Auto-proceed to next step if user logs in while on login-required step
    useEffect(() => {
        if (isAuthenticated && currentStep === 'login-required') {
            // Check if user info is complete before going to address
            if (!isUserInfoComplete()) {
                setCurrentStep('user-info')
            } else {
                setCurrentStep('address')
            }
        }
    }, [isAuthenticated, currentStep, user])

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

        // Clear previous errors
        setCouponError('')

        try {
            const productIds = items.map((item) => item.id)
            const orderAmount = totalPrice

            const result = await applyCouponMutation.mutateAsync({
                code: code,
                orderAmount,
                userId: user?._id,
                productIds
            })

            if (result.success) {
                // Find the full coupon details from the available coupons list to get displayDiscount
                const fullCoupon = availableCoupons?.find(c => c.code === code);
                const displayDiscount = fullCoupon?.displayDiscount;

                applyCoupon(result.data, displayDiscount);
                setCouponInput('')
                toast.success('Coupon applied')
            }
        } catch (error) {
            // Set error message in cart
            const errorMessage = error.message || 'Failed to apply coupon'
            setCouponError(errorMessage)
            // Error is already handled by the mutation (shows in sonner)
            console.error('Coupon application failed:', error)
        }
    }
    
    const handleApplyFromDialog = (code) => {
        setCouponInput(code)
        // Use a timeout to allow state to update before triggering apply
        setTimeout(() => handleApplyCoupon(code), 0)
    }

    const handleRemoveCoupon = () => {
        removeCoupon()
        setCouponError('')
        toast.success('Coupon removed')
    }

    const LoginRequired = () => (
        <>
            <SheetHeader className="px-6 py-4 border-b">
                <div className="flex items-center gap-4">
                    <button
                        onClick={handleBackToCart}
                        className="p-1 hover:bg-gray-100 rounded-full transition-colors">
                        <ArrowLeft className="w-5 h-5 text-gray-600" />
                    </button>
                    <SheetTitle className="text-left text-xl font-semibold text-gray-900">Login Required</SheetTitle>
                </div>
            </SheetHeader>

            <div className="flex-1 flex items-center justify-center p-6">
                <div className="text-center space-y-6 max-w-sm">
                    <ShieldX className="h-16 w-16 text-orange-500 mx-auto" />
                    <div className="space-y-2">
                        <h2 className="text-xl font-semibold text-gray-900">Login to Continue</h2>
                        <p className="text-gray-600 text-sm">You need to be logged in to proceed with your order and manage delivery addresses.</p>
                    </div>
                    <div className="space-y-3">
                        <Button
                            onClick={handleLogin}
                            className="w-full bg-primary hover:bg-primary/90 text-white py-3">
                            <LogIn className="h-4 w-4 mr-2" />
                            Login to Continue
                        </Button>
                        <Button
                            onClick={handleBackToCart}
                            variant="outline"
                            className="w-full">
                            Back to Cart
                        </Button>
                    </div>
                </div>
            </div>
        </>
    )

    const handleBackToCart = () => {
        setCurrentStep('cart')
        setCouponError('')
    }

    return (
        <>
            <Sheet
                open={isOpen}
                onOpenChange={handleClose}>
                <SheetContent className="w-full sm:max-w-lg lg:max-w-xl p-0 flex flex-col">
                    {currentStep === 'cart' && (
                        <>
                            <SheetHeader className="px-6 py-4 border-b">
                                <SheetTitle className="text-left text-xl font-semibold text-gray-900">Your Cart ({items.length})</SheetTitle>
                            </SheetHeader>

                            <div className="flex-1 overflow-auto">
                                {items.length === 0 ? (
                                    <div className="flex flex-col items-center justify-center h-64 text-gray-500">
                                        <p className="text-lg mb-2">Your cart is empty</p>
                                        <p className="text-sm">Add some products to get started</p>
                                    </div>
                                ) : (
                                    <div className="p-6 space-y-6">
                                        {items.map((item) => (
                                            <div
                                                key={`${item.id}-${item.selectedSize}-${item.variantId}`}
                                                className="bg-white rounded-lg border border-gray-100 p-4">
                                                <div className="flex gap-4">
                                                    <div className="w-20 h-20 bg-linear-to-br from-orange-200 to-red-200 rounded-lg overflow-hidden shrink-0">
                                                        {item.image ? (
                                                            <Image
                                                                src={item.image}
                                                                alt={item.name}
                                                                width={80}
                                                                height={80}
                                                                className="w-full h-full object-cover"
                                                            />
                                                        ) : (
                                                            <div className="w-full h-full bg-orange-400 rounded-md"></div>
                                                        )}
                                                    </div>
                                                    <div className="flex-1">
                                                        <div className="flex justify-between items-start mb-2">
                                                            <h3 className="font-semibold text-gray-900 text-sm leading-tight">{item.name}</h3>
                                                            <button
                                                                onClick={() => handleRemoveItem(item.id, item.selectedSize, item.variantId)}
                                                                className="text-gray-400 hover:text-gray-600 ml-2">
                                                                <Trash2 className="w-4 h-4" />
                                                            </button>
                                                        </div>
                                                        <p className="text-gray-600 text-xs mb-3">Size: {item.selectedSize}</p>
                                                        <div className="flex items-center justify-between">
                                                            <div className="flex items-center border border-gray-200 rounded-md">
                                                                <button
                                                                    onClick={() =>
                                                                        handleQuantityChange(
                                                                            item.id,
                                                                            item.selectedSize,
                                                                            item.variantId,
                                                                            item.quantity - 1
                                                                        )
                                                                    }
                                                                    className="p-2 hover:bg-gray-50 text-gray-600"
                                                                    disabled={item.quantity <= 1}>
                                                                    <Minus className="w-3 h-3" />
                                                                </button>
                                                                <span className="px-3 py-1 text-sm font-medium min-w-10 text-center">
                                                                    {item.quantity.toString().padStart(2, '0')}
                                                                </span>
                                                                <button
                                                                    onClick={() =>
                                                                        handleQuantityChange(
                                                                            item.id,
                                                                            item.selectedSize,
                                                                            item.variantId,
                                                                            item.quantity + 1
                                                                        )
                                                                    }
                                                                    className="p-2 hover:bg-gray-50 text-gray-600">
                                                                    <Plus className="w-3 h-3" />
                                                                </button>
                                                            </div>
                                                            <p className="font-bold text-gray-900">₹{item.price}</p>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}

                                        {/* Coupon Section */}
                                        <div className="space-y-3">
                                            {appliedCoupon ? (
                                                <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                                                    <div className="flex items-center justify-between">
                                                        <div className="flex items-center gap-2">
                                                            <CheckCircle className="h-4 w-4 text-green-600" />
                                                            <div>
                                                                <p className="text-sm font-medium text-green-800">
                                                                    {appliedCoupon.name}
                                                                    {appliedCoupon.displayDiscount && (
                                                                        <Badge variant="outline" className="ml-2 text-green-600 border-green-600/50">{appliedCoupon.displayDiscount}</Badge>
                                                                    )}
                                                                </p>
                                                                <p className="text-xs text-green-600">You saved ₹{couponDiscount}</p>
                                                            </div>
                                                        </div>
                                                        <button
                                                            onClick={handleRemoveCoupon}
                                                            className="text-green-600 hover:text-green-800">
                                                            <X className="h-4 w-4" />
                                                        </button>
                                                    </div>
                                                </div>
                                            ) : (
                                                <div className="space-y-2">
                                                    <div className="flex gap-2">
                                                        <Input
                                                            placeholder="Enter coupon code"
                                                            value={couponInput}
                                                            onChange={(e) => {
                                                                setCouponInput(e.target.value)
                                                                setCouponError('') // Clear error when user types
                                                            }}
                                                            className="flex-1 rounded-lg border-gray-200"
                                                            disabled={applyCouponMutation.isPending}
                                                        />
                                                        <Button
                                                            onClick={() => handleApplyCoupon()}
                                                            disabled={applyCouponMutation.isPending || !couponInput.trim()}
                                                            className="bg-primary hover:bg-primary/90 text-white px-6 rounded-lg">
                                                            {applyCouponMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Apply'}
                                                        </Button>
                                                    </div>
                                                    <div className="text-right">
                                                        <Button
                                                            variant="link"
                                                            className="text-primary h-auto p-0 text-sm"
                                                            onClick={() => setShowCouponsDialog(true)}
                                                        >
                                                            View Available Coupons
                                                        </Button>
                                                    </div>
                                                    {/* Coupon Error Display */}
                                                    {couponError && (
                                                        <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-lg">
                                                            <AlertCircle className="h-4 w-4 text-red-600 shrink-0" />
                                                            <p className="text-sm text-red-700">{couponError}</p>
                                                        </div>
                                                    )}
                                                </div>
                                            )}
                                        </div>

                                        {/* Price Details */}
                                        <div className="bg-white rounded-lg border border-gray-100 p-4">
                                            <h3 className="font-bold text-gray-900 text-lg mb-4">Price Details</h3>
                                            <div className="space-y-3">
                                                <div className="flex justify-between text-gray-700">
                                                    <span>Cart MRP ({items.length} items)</span>
                                                    <span>₹{totalPrice}</span>
                                                </div>

                                                {appliedCoupon && (
                                                    <div className="flex justify-between text-green-600">
                                                        <span>Coupon Discount</span>
                                                        <span>-₹{couponDiscount}</span>
                                                    </div>
                                                )}

                                                <div className="flex justify-between text-gray-700">
                                                    <span>Shipping</span>
                                                    <span className={shipping === 0 ? 'text-green-600' : ''}>
                                                        {shipping === 0 ? 'Free' : `₹${shipping}`}
                                                    </span>
                                                </div>

                                                <Separator />

                                                <div className="flex justify-between font-bold text-lg text-gray-900">
                                                    <span>You Pay</span>
                                                    <span>₹{finalTotal}</span>
                                                </div>

                                                {shipping > 0 && (
                                                    <div className="text-xs text-gray-500 text-center">
                                                        Add ₹{499 - subtotal} more for free shipping
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>

                            {items.length > 0 && (
                                <div className="border-t bg-white p-6">
                                    <div className="flex items-center justify-between mb-4">
                                        <div>
                                            <p className="text-xl font-semibold text-gray-900">₹{finalTotal}</p>
                                            <p className="text-sm text-gray-600">Grand Total</p>
                                        </div>
                                        <Button
                                            onClick={handleProceed}
                                            disabled={isProcessing || isCreatingOrder}
                                            className="bg-primary hover:bg-primary/90 text-white px-8 py-3 rounded-lg font-semibold flex items-center gap-2 w-64">
                                            {isProcessing || isCreatingOrder ? (
                                                <>
                                                    <Loader2 className="h-4 w-4 animate-spin" />
                                                    Processing...
                                                </>
                                            ) : (
                                                <>
                                                    Proceed
                                                    <ArrowRight className="w-4 h-4" />
                                                </>
                                            )}
                                        </Button>
                                    </div>
                                </div>
                            )}
                        </>
                    )}

                    {currentStep === 'login-required' && <LoginRequired />}

                    {currentStep === 'user-info' && (
                        <UserInfoForm
                            onBack={handleBackToCart}
                            onContinue={handleUserInfoContinue}
                            isLoading={isProcessing || isCreatingOrder}
                        />
                    )}

                    {currentStep === 'address' && (
                        <AddressSelection
                            onBack={handleBackToCart}
                            onSubmit={handleAddressSubmit}
                            isLoading={isProcessing || isCreatingOrder}
                        />
                    )}
                </SheetContent>
            </Sheet>

            {/* Login Modal */}
            <LoginModal
                isOpen={showLoginModal}
                onClose={() => setShowLoginModal(false)}
                onLogin={handleLoginSuccess}
            />

            {/* Available Coupons Dialog */}
            <AvailableCouponsDialog
                open={showCouponsDialog}
                onClose={() => setShowCouponsDialog(false)}
                onApplyCoupon={handleApplyFromDialog}
            />
        </>
    )
}

export default CartSidebar

