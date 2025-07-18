'use client'

import { useEffect, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { CheckCircle, Package, Truck, CreditCard } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { useGetOrder } from '@/hooks/useOrders'
import Link from 'next/link'

export default function OrderConfirmationPage() {
    const searchParams = useSearchParams()
    const orderId = searchParams.get('orderId')

    const {
        data: orderResponse,
        isLoading,
        error
    } = useGetOrder(orderId, {
        enabled: !!orderId
    })

    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
                    <p>Loading order details...</p>
                </div>
            </div>
        )
    }

    if (error || !orderResponse?.data) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="text-center">
                    <h1 className="text-2xl font-bold text-gray-900 mb-4">Order Not Found</h1>
                    <p className="text-gray-600 mb-6">We couldn't find the order you're looking for.</p>
                    <Link href="/">
                        <Button>Continue Shopping</Button>
                    </Link>
                </div>
            </div>
        )
    }

    const order = orderResponse.data

    return (
        <div className="min-h-screen bg-gray-50 py-8">
            <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
                {/* Success Header */}
                <div className="text-center mb-8">
                    <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
                    <h1 className="text-3xl font-bold text-gray-900 mb-2">Order Confirmed!</h1>
                    <p className="text-lg text-gray-600">Thank you for your purchase. Your order has been successfully placed.</p>
                </div>

                {/* Order Summary Card */}
                <Card className="mb-6">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Package className="w-5 h-5" />
                            Order Summary
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <h3 className="font-semibold text-gray-900 mb-2">Order Details</h3>
                                <div className="space-y-1 text-sm">
                                    <p>
                                        <span className="text-gray-600">Order Number:</span> <span className="font-medium">{order.orderNumber}</span>
                                    </p>
                                    <p>
                                        <span className="text-gray-600">Order Date:</span>{' '}
                                        <span className="font-medium">{new Date(order.createdAt).toLocaleDateString()}</span>
                                    </p>
                                    <p>
                                        <span className="text-gray-600">Status:</span> <span className="font-medium capitalize">{order.status}</span>
                                    </p>
                                    <p>
                                        <span className="text-gray-600">Payment Status:</span>{' '}
                                        <span className="font-medium capitalize">{order.payment?.status}</span>
                                    </p>
                                </div>
                            </div>

                            <div>
                                <h3 className="font-semibold text-gray-900 mb-2">Total Amount</h3>
                                <div className="space-y-1 text-sm">
                                    <p className="flex justify-between">
                                        <span className="text-gray-600">Subtotal:</span>
                                        <span>₹{order.pricing?.subtotal}</span>
                                    </p>
                                    <p className="flex justify-between">
                                        <span className="text-gray-600">Shipping:</span>
                                        <span>₹{order.pricing?.shippingCharges || 0}</span>
                                    </p>
                                    {order.pricing?.couponDiscount > 0 && (
                                        <p className="flex justify-between text-green-600">
                                            <span>Discount:</span>
                                            <span>-₹{order.pricing?.couponDiscount}</span>
                                        </p>
                                    )}
                                    <hr className="my-2" />
                                    <p className="flex justify-between font-semibold text-lg">
                                        <span>Total:</span>
                                        <span>₹{order.pricing?.total}</span>
                                    </p>
                                </div>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Shipping Address Card */}
                <Card className="mb-6">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Truck className="w-5 h-5" />
                            Shipping Address
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-sm">
                            <p className="font-medium">{order.shippingAddress?.contactName}</p>
                            <p>{order.shippingAddress?.street}</p>
                            {order.shippingAddress?.landmark && <p>Landmark: {order.shippingAddress.landmark}</p>}
                            <p>
                                {order.shippingAddress?.city}, {order.shippingAddress?.state} - {order.shippingAddress?.pincode}
                            </p>
                            <p>{order.shippingAddress?.country}</p>
                            <p className="mt-2">Phone: {order.shippingAddress?.contactPhone}</p>
                        </div>
                    </CardContent>
                </Card>

                {/* Order Items Card */}
                <Card className="mb-6">
                    <CardHeader>
                        <CardTitle>Order Items</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4">
                            {order.items?.map((item, index) => (
                                <div
                                    key={index}
                                    className="flex items-center gap-4 p-4 border rounded-lg">
                                    <div className="w-16 h-16 bg-gray-100 rounded-md overflow-hidden">
                                        {item.productSnapshot?.image && (
                                            <img
                                                src={item.productSnapshot.image}
                                                alt={item.productSnapshot.name}
                                                className="w-full h-full object-contain"
                                            />
                                        )}
                                    </div>
                                    <div className="flex-1">
                                        <h4 className="font-medium">{item.productSnapshot?.name}</h4>
                                        <p className="text-sm text-gray-600">Size: {item.variant?.size}</p>
                                        <p className="text-sm text-gray-600">Quantity: {item.quantity}</p>
                                    </div>
                                    <div className="text-right">
                                        <p className="font-semibold">₹{item.price?.final * item.quantity}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>

                {/* Action Buttons */}
                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                    <Link href="/profile/orders">
                        <Button
                            variant="outline"
                            className="w-full sm:w-auto">
                            View All Orders
                        </Button>
                    </Link>
                    <Link href="/">
                        <Button className="w-full sm:w-auto">Continue Shopping</Button>
                    </Link>
                </div>

                {/* Next Steps */}
                <div className="mt-8 text-center">
                    <h3 className="font-semibold text-gray-900 mb-2">What's Next?</h3>
                    <div className="text-sm text-gray-600 space-y-1">
                        <p>• You'll receive an email confirmation shortly</p>
                        <p>• We'll notify you when your order ships</p>
                        <p>• Track your order status in your account</p>
                    </div>
                </div>
            </div>
        </div>
    )
}
