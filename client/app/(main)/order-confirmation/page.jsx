'use client'

import { useEffect, useState, useRef } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Check } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import useCartStore from '@/store/cartStore'

const OrderConfirmationPage = () => {
    const router = useRouter()
    const searchParams = useSearchParams()
    const [orderData, setOrderData] = useState(null)
    const [isLoading, setIsLoading] = useState(true)
    const [isMounted, setIsMounted] = useState(false)
    const { clearCart } = useCartStore()
    const hasProcessed = useRef(false)

    // First useEffect to handle mounting
    useEffect(() => {
        setIsMounted(true)
    }, [])

    useEffect(() => {
        // Don't run if not mounted (prevents SSR issues)
        if (!isMounted) return

        // Prevent double execution
        if (hasProcessed.current) {
            console.log('Effect already processed, skipping...') // Debug log
            return
        }

        let isComponentMounted = true
        const orderId = searchParams.get('orderId')
        console.log('Order ID from URL:', orderId) // Debug log
        console.log('Processing order data for the first time...') // Debug log

        // Add a small delay to ensure localStorage is available after navigation
        const checkOrderData = () => {
            if (!isComponentMounted || hasProcessed.current) return false

            console.log('Checking for order data...') // Debug log
            
            // Check if we're in the browser environment
            if (typeof window === 'undefined' || typeof localStorage === 'undefined') {
                console.log('Not in browser environment, skipping localStorage access')
                return false
            }

            console.log('All localStorage keys:', Object.keys(localStorage)) // Debug log

            // Get order data from localStorage
            let storedOrderData = localStorage.getItem('orderData')
            console.log('Found stored data:', storedOrderData ? 'Yes' : 'No') // Debug log

            // If no primary data, try backup with order ID
            if (!storedOrderData && orderId) {
                const backupKey = `orderData_${orderId}`
                storedOrderData = localStorage.getItem(backupKey)
                console.log('Found backup data:', storedOrderData ? 'Yes' : 'No') // Debug log
            }

            console.log('Raw localStorage data:', storedOrderData) // Debug log

            if (storedOrderData) {
                try {
                    const parsedOrderData = JSON.parse(storedOrderData)
                    console.log('Parsed order data:', parsedOrderData) // Debug log

                    // Verify the order ID matches if provided
                    if (orderId && parsedOrderData.id !== orderId) {
                        console.warn('Order ID mismatch:', parsedOrderData.id, 'vs', orderId)
                    }

                    if (isComponentMounted && !hasProcessed.current) {
                        hasProcessed.current = true // Mark as processed
                        setOrderData(parsedOrderData)
                        setIsLoading(false)

                        // Clear the cart now that we have successfully loaded the order
                        clearCart()

                        // Clear the order data from localStorage after setting it
                        localStorage.removeItem('orderData')
                        if (orderId) {
                            localStorage.removeItem(`orderData_${orderId}`)
                        }
                        console.log('Order data processed successfully!') // Debug log
                    }
                    return true
                } catch (error) {
                    console.error('Error parsing order data:', error)
                    if (isComponentMounted && !hasProcessed.current) {
                        hasProcessed.current = true // Mark as processed
                        setIsLoading(false)
                        router.push('/')
                    }
                    return false
                }
            }
            return false
        }

        // Try immediately first
        const dataFound = checkOrderData()

        if (!dataFound && isComponentMounted && !hasProcessed.current) {
            // If no data found, try again after a short delay (fallback)
            const timeoutId = setTimeout(() => {
                if (!isComponentMounted || hasProcessed.current) return
                console.log('Retrying after delay...') // Debug log
                const retryFound = checkOrderData()
                if (!retryFound && isComponentMounted && !hasProcessed.current) {
                    // Final fallback - if we have an order ID but no data, redirect anyway
                    console.log('No order data found after retry, redirecting to home') // Debug log
                    hasProcessed.current = true // Mark as processed
                    setIsLoading(false)
                    router.push('/')
                }
            }, 500)

            return () => {
                isComponentMounted = false
                clearTimeout(timeoutId)
            }
        }

        return () => {
            isComponentMounted = false
        }
    }, [isMounted, searchParams, router, clearCart])

    // Show loading state until component is mounted and data is loaded
    if (!isMounted || isLoading || !orderData) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="flex flex-col items-center">
                    <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary mb-4"></div>
                    <p className="text-gray-600">Loading your order confirmation...</p>
                </div>
            </div>
        )
    }

    return (
        <div className="min-h-screen ">
            {/* Main Content */}
            <div className="max-w-4xl mx-auto px-4 py-8">
                {/* Success Message */}
                <div className="text-center mb-8">
                    <h1 className="text-3xl font-semibold text-primary mb-4">
                        Woohoo!
                        <span className="text-gray-900 ml-2">Your order is confirmed</span>
                    </h1>
                    <p className="text-gray-600 max-w-lg mx-auto">
                        Seat tight, your product is on the right away. We'll notify you as soon as your shipment is on its way.
                    </p>
                </div>

                {/* Progress Indicator */}
                <div className="flex items-center justify-center space-x-8 mb-12">
                    <div className="flex flex-col items-center">
                        <div className="w-12 h-12 bg-primary rounded-full flex items-center justify-center mb-2">
                            <Check className="w-6 h-6 text-white" />
                        </div>
                        <span className="text-sm text-gray-700 font-medium">Ordered placed</span>
                    </div>

                    <div className="flex-1 h-px bg-gray-300 max-w-24"></div>

                    <div className="flex flex-col items-center">
                        <div className="w-12 h-12 border-2 border-gray-300 rounded-full flex items-center justify-center mb-2">
                            <div className="w-5 h-5 bg-gray-300 rounded-full"></div>
                        </div>
                        <span className="text-sm text-gray-600">Ready to ship</span>
                    </div>

                    <div className="flex-1 h-px bg-gray-300 max-w-24"></div>

                    <div className="flex flex-col items-center">
                        <div className="w-12 h-12 border-2 border-gray-300 rounded-full flex items-center justify-center mb-2">
                            <div className="w-5 h-5 bg-gray-300 rounded-full"></div>
                        </div>
                        <span className="text-sm text-gray-600 text-center">
                            Expected delivery
                            <br />
                            within 24
                        </span>
                    </div>
                </div>

                {/* View Your Order button */}
                <div className="text-center mb-8">
                    <Button
                        variant="outline"
                        className="px-8 py-2 border-primary text-primary hover:bg-primary hover:text-white">
                        View Your Order
                    </Button>
                </div>

                {/* Order Details */}
                <div className="bg-white rounded-lg border border-gray-200 p-6 mb-6">
                    <h2 className="text-xl font-bold text-gray-900 mb-6">Order Details</h2>

                    <div className="mb-6">
                        <div className="flex justify-between text-sm mb-4">
                            <span className="text-gray-600">Confirmation number:</span>
                            <span className="font-medium text-gray-900">{orderData.id}</span>
                        </div>
                    </div>

                    {/* Order Items */}
                    {orderData.items.map((item) => (
                        <div
                            key={`${item.id}-${item.selectedSize}`}
                            className="flex items-center gap-4 p-4  rounded-lg mb-4">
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
                                <h3 className="font-semibold text-gray-900 mb-1">{item.name}</h3>
                                <p className="text-gray-600 text-sm mb-1">Transaction ID: #{Date.now()}</p>
                                <p className="text-gray-600 text-sm">Qty: {item.quantity}</p>
                            </div>
                            <div className="text-right">
                                <p className="text-xl font-bold text-gray-900">₹{item.price}</p>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Shipping Address and Payment Info */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Shipping Address */}
                    <div className="bg-white rounded-lg border border-gray-200 p-6">
                        <h3 className="font-bold text-gray-900 mb-4">Shipping address</h3>
                        <div className="text-sm text-gray-600 space-y-1">
                            <p className="font-medium text-gray-900">{orderData.address.name}</p>
                            <p>
                                {orderData.address.houseNumber}, {orderData.address.roadName}
                            </p>
                            <p>Pincode: {orderData.address.pincode}</p>
                            <p>Phone: {orderData.address.phone}</p>
                            {orderData.address.email && <p>Email: {orderData.address.email}</p>}
                        </div>
                    </div>

                    {/* Payment Info */}
                    <div className="bg-white rounded-lg border border-gray-200 p-6">
                        <h3 className="font-bold text-gray-900 mb-4">Paid With UPI</h3>
                        <div className="text-sm text-gray-600 space-y-2">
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
                            <div className="border-t pt-2 mt-3">
                                <div className="flex justify-between font-bold text-lg text-gray-900">
                                    <span>You Pay</span>
                                    <span>₹{orderData.total}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Continue Shopping */}
                <div className="text-center mt-8">
                    <Link href="/">
                        <Button className="">Continue Shopping</Button>
                    </Link>
                </div>
            </div>
        </div>
    )
}

export default OrderConfirmationPage