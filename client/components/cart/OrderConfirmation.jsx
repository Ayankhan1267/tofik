'use client'

import { SheetHeader, SheetTitle } from '@/components/ui/sheet'
import { Button } from '@/components/ui/button'
import { ArrowLeft, Check } from 'lucide-react'
import useCartStore from '@/store/cartStore'

const OrderConfirmation = ({ orderData, onBack, onClose }) => {
    const { clearCart } = useCartStore()

    const handleContinueShopping = () => {
        clearCart()
        onClose()
    }

    return (
        <>
            <SheetHeader className="px-6 py-4 border-b">
                <div className="flex items-center gap-4">
                    <button
                        onClick={onBack}
                        className="p-1 hover:bg-gray-100 rounded-full transition-colors">
                        <ArrowLeft className="w-5 h-5 text-gray-600" />
                    </button>
                    <SheetTitle className="text-left text-xl font-bold text-gray-900">Order Confirmation</SheetTitle>
                </div>
            </SheetHeader>

            <div className="flex-1 overflow-auto">
                <div className="p-6 space-y-6">
                    {/* Success Message */}
                    <div className="text-center space-y-4 py-8">
                        <h2 className="text-2xl font-bold text-primary">Woohoo! Your order is confirmed</h2>
                        <p className="text-gray-600 text-sm max-w-sm mx-auto">
                            Seat tight, your product on the right away. We'll notify you as soon your shipment is on its way.
                        </p>
                    </div>

                    {/* Progress Indicator */}
                    <div className="flex items-center justify-center space-x-8 py-6">
                        <div className="flex flex-col items-center">
                            <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center">
                                <Check className="w-5 h-5 text-white" />
                            </div>
                            <span className="text-xs text-gray-600 mt-2">Ordered placed</span>
                        </div>

                        <div className="flex-1 h-px bg-gray-200"></div>

                        <div className="flex flex-col items-center">
                            <div className="w-10 h-10 border-2 border-gray-200 rounded-full flex items-center justify-center">
                                <div className="w-4 h-4 bg-gray-200 rounded-full"></div>
                            </div>
                            <span className="text-xs text-gray-600 mt-2">Ready to ship</span>
                        </div>

                        <div className="flex-1 h-px bg-gray-200"></div>

                        <div className="flex flex-col items-center">
                            <div className="w-10 h-10 border-2 border-gray-200 rounded-full flex items-center justify-center">
                                <div className="w-4 h-4 bg-gray-200 rounded-full"></div>
                            </div>
                            <span className="text-xs text-gray-600 mt-2">Delivered delivery within 24</span>
                        </div>
                    </div>

                    {/* View Your Order button */}
                    <div className="text-center">
                        <Button
                            variant="outline"
                            className="px-8 py-2 border-primary text-primary hover:bg-primary hover:text-white">
                            View Your Order
                        </Button>
                    </div>

                    {/* Order Details */}
                    <div className="bg-white rounded-lg border border-gray-100 p-4">
                        <h3 className="font-bold text-gray-900 text-lg mb-4">Order Details</h3>

                        <div className="space-y-3 mb-4">
                            <div className="flex justify-between text-sm">
                                <span className="text-gray-600">Confirmation number:</span>
                                <span className="font-medium text-gray-900">{orderData.id}</span>
                            </div>
                        </div>

                        {/* Order Item */}
                        {orderData.items.map((item) => (
                            <div
                                key={`${item.id}-${item.selectedSize}`}
                                className="flex gap-4 p-4 bg-gray-50 rounded-lg mb-4">
                                <div className="w-16 h-16 bg-gradient-to-br from-orange-200 to-red-200 rounded-lg flex items-center justify-center flex-shrink-0">
                                    <div className="w-full h-full bg-orange-400 rounded-md"></div>
                                </div>
                                <div className="flex-1">
                                    <h4 className="font-semibold text-gray-900 text-sm mb-1">{item.name}</h4>
                                    <p className="text-gray-600 text-xs mb-2">Transaction ID: #{Date.now()}</p>
                                    <p className="text-gray-600 text-xs">Qty: {item.quantity}</p>
                                </div>
                                <div className="text-right">
                                    <p className="font-bold text-gray-900">₹{item.price}</p>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Shipping Address and Payment Info */}
                    <div className="grid grid-cols-1 gap-4">
                        <div className="bg-white rounded-lg border border-gray-100 p-4">
                            <h4 className="font-semibold text-gray-900 mb-2">Shipping address</h4>
                            <div className="text-sm text-gray-600">
                                <p className="font-medium text-gray-900">{orderData.address.name}</p>
                                <p>
                                    {orderData.address.houseNumber}, {orderData.address.roadName}
                                </p>
                                <p>Pincode: {orderData.address.pincode}</p>
                                <p>Phone: {orderData.address.phone}</p>
                                {orderData.address.email && <p>Email: {orderData.address.email}</p>}
                            </div>
                        </div>

                        <div className="bg-white rounded-lg border border-gray-100 p-4">
                            <h4 className="font-semibold text-gray-900 mb-2">Paid With UPI</h4>
                            <div className="text-sm text-gray-600 space-y-1">
                                <div className="flex justify-between">
                                    <span>Cart MRP:</span>
                                    <span>₹{orderData.subtotal}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span>Cart Discount:</span>
                                    <span>₹{orderData.discount}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span>Shipping:</span>
                                    <span>{orderData.shipping === 0 ? 'Free' : `₹${orderData.shipping}`}</span>
                                </div>
                                <div className="border-t pt-2 mt-2">
                                    <div className="flex justify-between font-semibold text-gray-900">
                                        <span>You Pay</span>
                                        <span>₹{orderData.total}</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Continue Shopping button */}
            <div className="border-t bg-white p-6">
                <Button
                    onClick={handleContinueShopping}
                    className="w-full bg-primary hover:bg-primary/90 text-white py-4 rounded-lg font-semibold text-lg">
                    Continue Shopping
                </Button>
            </div>
        </>
    )
}

export default OrderConfirmation
