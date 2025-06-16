'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Separator } from '@/components/ui/separator'
import { ArrowLeft, Minus, Plus, Trash2, ArrowRight } from 'lucide-react'
import useCartStore from '@/store/cartStore'
import Image from 'next/image'
import AddressForm from './AddressForm'

const CartSidebar = ({ isOpen, onClose }) => {
    const router = useRouter()
    const { items, totalPrice, updateQuantity, removeFromCart, clearCart } = useCartStore()
    const [currentStep, setCurrentStep] = useState('cart') // 'cart', 'address'
    const [couponCode, setCouponCode] = useState('')
    const [discount, setDiscount] = useState(40)

    const subtotal = totalPrice
    const shipping = 70
    const finalTotal = subtotal - discount + (subtotal >= 500 ? 0 : shipping)

    const handleQuantityChange = (productId, selectedSize, newQuantity) => {
        updateQuantity(productId, selectedSize, newQuantity)
    }

    const handleRemoveItem = (productId, selectedSize) => {
        removeFromCart(productId, selectedSize)
    }

    const handleProceed = () => {
        setCurrentStep('address')
    }

    const handleAddressSubmit = (addressData) => {
        const order = {
            id: Date.now().toString(),
            items: [...items], // Create a copy of items to avoid reference issues
            subtotal: subtotal,
            discount: discount,
            shipping: subtotal >= 500 ? 0 : shipping,
            total: finalTotal,
            address: addressData,
            createdAt: new Date()
        }

        console.log('Storing order data:', order) // Debug log

        try {
            // Store order data in localStorage with unique key
            const orderKey = `orderData_${order.id}`
            localStorage.setItem('orderData', JSON.stringify(order))
            localStorage.setItem(orderKey, JSON.stringify(order)) // Backup with unique key

            // Verify it was stored
            const stored = localStorage.getItem('orderData')
            const storedBackup = localStorage.getItem(orderKey)
            console.log('Verified stored data:', stored ? 'Success' : 'Failed') // Debug log
            console.log('Verified backup stored data:', storedBackup ? 'Success' : 'Failed') // Debug log
            console.log('All localStorage keys:', Object.keys(localStorage)) // Debug log

            // Close sidebar and redirect with a small delay to ensure localStorage is written
            onClose()

            // Use setTimeout to ensure localStorage is written before navigation
            setTimeout(() => {
                // Also encode order ID in URL as backup
                router.push(`/order-confirmation?orderId=${order.id}`)
            }, 100)
        } catch (error) {
            console.error('Error storing order data:', error)
            alert('There was an error processing your order. Please try again.')
        }
    }

    const handleBackToCart = () => {
        setCurrentStep('cart')
    }

    const applyCoupon = () => {
        // Simple coupon logic - you can expand this
        if (couponCode.toLowerCase() === 'save40') {
            setDiscount(40)
        }
    }

    return (
        <Sheet
            open={isOpen}
            onOpenChange={onClose}>
            <SheetContent className="w-full sm:max-w-md p-0 flex flex-col">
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
                                    {/* Cart Items */}
                                    {items.map((item) => (
                                        <div
                                            key={`${item.id}-${item.selectedSize}`}
                                            className="bg-white rounded-lg border border-gray-100 p-4">
                                            <div className="flex gap-4">
                                                <div className="w-20 h-20 bg-gradient-to-br from-orange-200 to-red-200 rounded-lg overflow-hidden flex-shrink-0">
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
                                                            onClick={() => handleRemoveItem(item.id, item.selectedSize)}
                                                            className="text-gray-400 hover:text-gray-600 ml-2">
                                                            <Trash2 className="w-4 h-4" />
                                                        </button>
                                                    </div>
                                                    <p className="text-gray-600 text-xs mb-3">Size: {item.selectedSize}</p>
                                                    <div className="flex items-center justify-between">
                                                        <div className="flex items-center border border-gray-200 rounded-md">
                                                            <button
                                                                onClick={() => handleQuantityChange(item.id, item.selectedSize, item.quantity - 1)}
                                                                className="p-2 hover:bg-gray-50 text-gray-600"
                                                                disabled={item.quantity <= 1}>
                                                                <Minus className="w-3 h-3" />
                                                            </button>
                                                            <span className="px-3 py-1 text-sm font-medium min-w-[40px] text-center">
                                                                {item.quantity.toString().padStart(2, '0')}
                                                            </span>
                                                            <button
                                                                onClick={() => handleQuantityChange(item.id, item.selectedSize, item.quantity + 1)}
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

                                    {/* Apply Coupon */}
                                    <div className="space-y-3">
                                        <div className="flex gap-2">
                                            <Input
                                                placeholder="Apply Coupon"
                                                value={couponCode}
                                                onChange={(e) => setCouponCode(e.target.value)}
                                                className="flex-1 rounded-lg border-gray-200"
                                            />
                                            <Button
                                                onClick={applyCoupon}
                                                className="bg-primary hover:bg-primary/90 text-white px-8 rounded-lg">
                                                Apply
                                            </Button>
                                        </div>
                                    </div>

                                    {/* Price Details */}
                                    <div className="bg-white rounded-lg border border-gray-100 p-4">
                                        <h3 className="font-bold text-gray-900 text-lg mb-4">Price Details</h3>
                                        <div className="space-y-3">
                                            <div className="flex justify-between text-gray-700">
                                                <span>Cart MRP ({items.length} items)</span>
                                                <span>₹{subtotal}</span>
                                            </div>
                                            <div className="flex justify-between text-gray-700">
                                                <span>Cart Discount</span>
                                                <span>₹{discount}</span>
                                            </div>
                                            <div className="flex justify-between text-gray-700">
                                                <span>Shipping</span>
                                                <span className={subtotal >= 500 ? 'text-green-600' : ''}>
                                                    {subtotal >= 500 ? 'Free' : `₹${shipping}`}
                                                </span>
                                            </div>
                                            <Separator />
                                            <div className="flex justify-between font-bold text-lg text-gray-900">
                                                <span>You Pay</span>
                                                <span>₹{finalTotal}</span>
                                            </div>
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
                                        className="bg-primary hover:bg-primary/90 text-white px-8 py-3 rounded-lg font-semibold flex items-center gap-2 w-64">
                                        Proceed
                                        <ArrowRight className="w-4 h-4" />
                                    </Button>
                                </div>
                            </div>
                        )}
                    </>
                )}

                {currentStep === 'address' && (
                    <AddressForm
                        onBack={handleBackToCart}
                        onSubmit={handleAddressSubmit}
                    />
                )}
            </SheetContent>
        </Sheet>
    )
}

export default CartSidebar
