'use client'

import { Suspense, useEffect } from 'react'
import { useSearchParams } from 'next/navigation'
import { CheckCircle, Package, Clock, Truck } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { useGetOrder } from '@/hooks/useOrders'
import Link from 'next/link'
import confetti from 'canvas-confetti'

function OrderConfirmationContent() {
    const searchParams = useSearchParams()
    const orderId = searchParams.get('orderId')

    const {
        data: orderResponse,
        isLoading,
        error
    } = useGetOrder(orderId, {
        enabled: !!orderId
    })

    // Trigger confetti animation when order is successfully loaded
    useEffect(() => {
        if (orderResponse?.data && !isLoading) {
            // Trigger confetti animation
            const triggerConfetti = () => {
                // Main confetti burst
                confetti({
                    particleCount: 100,
                    spread: 70,
                    origin: { y: 0.6 }
                })

                // Additional bursts for celebration
                setTimeout(() => {
                    confetti({
                        particleCount: 50,
                        angle: 60,
                        spread: 55,
                        origin: { x: 0 }
                    })
                }, 250)

                setTimeout(() => {
                    confetti({
                        particleCount: 50,
                        angle: 120,
                        spread: 55,
                        origin: { x: 1 }
                    })
                }, 400)

                // Final burst
                setTimeout(() => {
                    confetti({
                        particleCount: 30,
                        spread: 100,
                        origin: { y: 0.8 }
                    })
                }, 600)
            }

            triggerConfetti()
        }
    }, [orderResponse?.data, isLoading])

    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center ">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-teal-500 mx-auto mb-4"></div>
                    <p className="text-gray-600">Loading order details...</p>
                </div>
            </div>
        )
    }

    if (error || !orderResponse?.data) {
        return (
            <div className="min-h-screen flex items-center justify-center ">
                <div className="text-center">
                    <h1 className="text-2xl font-bold text-gray-900 mb-4">Order Not Found</h1>
                    <p className="text-gray-600 mb-6">We couldn't find the order you're looking for.</p>
                    <Link href="/">
                        <Button className="bg-teal-500 hover:bg-teal-600">Continue Shopping</Button>
                    </Link>
                </div>
            </div>
        )
    }

    const order = orderResponse.data

    return (
        <div className="min-h-screen  py-8">
            <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
                {/* Success Header */}
                <div className="text-center mb-8">
                    <h1 className="text-2xl sm:text-3xl font-bold mb-2">
                        <span className="text-teal-500">Woohoo!</span> Your order is confirmed
                    </h1>
                    <p className="text-gray-600 text-sm mb-6">
                        Rabt will start working on the right away.
                        <br />
                        We'll notify you as soon as it ships.
                    </p>

                    {/* Status Tracker - Mobile Responsive */}
                    <div className="flex items-center justify-center mb-8">
                        <div className="flex items-center space-x-2 sm:space-x-4 md:space-x-8">
                            {/* Ordered */}
                            <div className="flex flex-col items-center">
                                <div className="w-6 h-6 sm:w-8 sm:h-8 bg-gray-800 rounded-full flex items-center justify-center mb-2">
                                    <CheckCircle className="w-3 h-3 sm:w-4 sm:h-4 text-white" />
                                </div>
                                <div className="text-center">
                                    <p className="text-xs sm:text-sm font-medium text-gray-900">Ordered</p>
                                    <p className="text-xs text-gray-500">{new Date(order.createdAt).toLocaleDateString()}</p>
                                </div>
                            </div>

                            {/* Connection Line */}
                            <div className="w-4 sm:w-8 md:w-16 h-0.5 bg-gray-300"></div>

                            {/* Ready to ship */}
                            <div className="flex flex-col items-center">
                                <div className="w-6 h-6 sm:w-8 sm:h-8 bg-gray-300 rounded-full flex items-center justify-center mb-2">
                                    <Package className="w-3 h-3 sm:w-4 sm:h-4 text-gray-600" />
                                </div>
                                <div className="text-center">
                                    <p className="text-xs sm:text-sm font-medium text-gray-900">Ready to ship</p>
                                    <p className="text-xs text-gray-500">In process</p>
                                </div>
                            </div>

                            {/* Connection Line */}
                            <div className="w-4 sm:w-8 md:w-16 h-0.5 bg-gray-300"></div>

                            {/* Expected delivery */}
                            <div className="flex flex-col items-center">
                                <div className="w-6 h-6 sm:w-8 sm:h-8 bg-gray-300 rounded-full flex items-center justify-center mb-2">
                                    <Truck className="w-3 h-3 sm:w-4 sm:h-4 text-gray-600" />
                                </div>
                                <div className="text-center">
                                    <p className="text-xs sm:text-sm font-medium text-gray-900">Expected delivery</p>
                                    <p className="text-xs text-gray-500">3-5 days</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* View Order Button */}
                    <Link href="/profile/orders">
                        <Button className="bg-teal-500 hover:bg-teal-600 text-white px-6 sm:px-8 py-2 rounded-md text-sm sm:text-base">View Your Order</Button>
                    </Link>
                </div>

                {/* Lorem ipsum text */}
                <div className="text-center text-xs sm:text-sm text-gray-600 mb-8 px-4">
                    Lorem ipsum dolor sit amet consectetur. Nulla ultricies volutpat interdum neque molestudque rutrum in elit.
                </div>

                {/* Order Details */}
                <Card className="mb-6">
                    <CardContent className="p-4 sm:p-6">
                        <h2 className="text-lg sm:text-xl font-bold text-gray-900 mb-4 text-center">Order Details</h2>
                        <p className="text-center text-xs sm:text-sm text-gray-600 mb-6">
                            Confirmation number: <span className="font-medium">{order.orderNumber}</span>
                        </p>

                        {/* Product Items */}
                        <div className="space-y-4 mb-6">
                            {order.items?.map((item, index) => (
                                <div
                                    key={index}
                                    className="flex items-center justify-between p-3 sm:p-4 border rounded-lg">
                                    <div className="flex items-center gap-3 sm:gap-4">
                                        <div className="w-12 h-12 sm:w-16 sm:h-16 bg-gradient-to-br from-orange-300 to-red-400 rounded-lg overflow-hidden flex-shrink-0">
                                            {item.productSnapshot?.image ? (
                                                <img
                                                    src={item.productSnapshot.image}
                                                    alt={item.productSnapshot.name}
                                                    className="w-full h-full object-contain"
                                                />
                                            ) : (
                                                <div className="w-full h-full flex items-center justify-center">
                                                    <Package className="w-6 h-6 sm:w-8 sm:h-8 text-white" />
                                                </div>
                                            )}
                                        </div>
                                        <div className="min-w-0 flex-1">
                                            <h4 className="font-semibold text-gray-900 text-sm sm:text-base truncate">{item.productSnapshot?.name}</h4>
                                            <p className="text-xs sm:text-sm text-gray-600">
                                                {order.payment?.method === 'cod'
                                                    ? 'Cash on Delivery'
                                                    : `Transaction ID: ${order.payment?.razorpay?.paymentId || 'N/A'}`}
                                            </p>
                                            <p className="text-xs sm:text-sm text-gray-600">QTY: {item.quantity}</p>
                                        </div>
                                    </div>
                                    <div className="text-right flex-shrink-0">
                                        <p className="font-bold text-base sm:text-lg">₹{order.pricing.total}</p>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Shipping and Payment Grid */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
                            {/* Shipping Address */}
                            <div>
                                <h3 className="font-semibold text-gray-900 mb-3 text-sm sm:text-base">Shipping address</h3>
                                <div className="text-xs sm:text-sm text-gray-600 space-y-1">
                                    <p className="font-medium text-gray-900">{order.shippingAddress?.contactName}</p>
                                    <p>{order.shippingAddress?.street}</p>
                                    {order.shippingAddress?.landmark && <p>{order.shippingAddress.landmark}</p>}
                                    <p>
                                        {order.shippingAddress?.city}, {order.shippingAddress?.state}
                                    </p>
                                    <p>{order.shippingAddress?.pincode}</p>
                                </div>
                            </div>

                            {/* Payment Details */}
                            <div>
                                <h3 className="font-semibold text-gray-900 mb-3 text-sm sm:text-base">
                                    {order.payment?.method === 'cod'
                                        ? 'Payment Method: Cash on Delivery'
                                        : `Paid With ${order.payment?.method || 'UPI'}`}
                                </h3>
                                <div className="text-xs sm:text-sm space-y-2">
                                    <div className="flex justify-between">
                                        <span className="text-gray-600">
                                            Cart Total ({order.items?.length || 1} item{order.items?.length > 1 ? 's' : ''}):
                                        </span>
                                        <span className="text-gray-900">₹{order.pricing?.subtotal}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-gray-600">Cart Discount:</span>
                                        <span className="text-gray-900">₹{order.pricing?.couponDiscount || 0}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-gray-600">Shipping:</span>
                                        <span className="text-gray-900">₹{order.pricing?.shippingCharges || 0}</span>
                                    </div>
                                    <hr className="my-2" />
                                    <div className="flex justify-between font-semibold">
                                        <span>{order.payment?.method === 'cod' ? 'You Pay on Delivery' : 'You Pay'}</span>
                                        <span>₹{order.pricing?.total}</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Continue Shopping Button */}
                <div className="text-center">
                    <Link href="/">
                        <Button className="bg-teal-500 hover:bg-teal-600 text-white px-8 sm:px-12 py-3 rounded-md text-sm sm:text-base">Continue Shopping</Button>
                    </Link>
                </div>
            </div>
        </div>
    )
}

export default function OrderConfirmationPage() {
    return (
        <Suspense
            fallback={
                <div className="min-h-screen flex items-center justify-center ">
                    <div className="text-center">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-teal-500 mx-auto mb-4"></div>
                        <p className="text-gray-600">Loading...</p>
                    </div>
                </div>
            }>
            <OrderConfirmationContent />
        </Suspense>
    )
}

