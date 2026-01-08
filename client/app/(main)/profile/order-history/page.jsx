'use client'

import Image from 'next/image'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Star, Package } from 'lucide-react'

const OrderHistoryPage = () => {
    // Sample order history data
    const orderHistory = [
        // {
        //     id: 1,
        //     productName: 'Pure Radiance Oil',
        //     price: '₹408',
        //     date: 'May 1, 2025',
        //     status: 'Delivered',
        //     image: '/images/product1.png',
        //     rating: 4,
        //     canReview: true,
        //     variant: '100ml'
        // }
        // Add more order history items
    ]

    const renderStars = (rating) => {
        return Array.from({ length: 5 }, (_, index) => (
            <Star
                key={index}
                className={`h-4 w-4 ${index < rating ? 'text-yellow-400 fill-current' : 'text-gray-300'}`}
            />
        ))
    }

    const getStatusColor = (status) => {
        switch (status.toLowerCase()) {
            case 'delivered':
                return 'bg-green-100 text-green-800'
            case 'shipped':
                return 'bg-blue-100 text-blue-800'
            case 'cancelled':
                return 'bg-red-100 text-red-800'
            default:
                return 'bg-gray-100 text-gray-800'
        }
    }

    return (
        <div className="p-4 lg:p-6">
            {orderHistory.length > 0 ? (
                <div className="space-y-4">
                    {orderHistory.map((order) => (
                        <div
                            key={order.id}
                            className="p-4 border-b border-teal-100 bg-white rounded-lg">
                            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between">
                                {/* Product Info */}
                                <div className="flex items-center space-x-4 mb-4 lg:mb-0">
                                    <div className="relative w-16 h-16 lg:w-20 lg:h-20 rounded-lg overflow-hidden bg-white">
                                        <Image
                                            src={order.image}
                                            alt={order.productName}
                                            fill
                                            className="object-cover"
                                        />
                                    </div>
                                    <div>
                                        <h3 className="font-medium text-gray-900">{order.productName}</h3>
                                        <Badge variant="secondary">{order.variant}</Badge>
                                        {order.rating > 0 && <div className="flex items-center space-x-1 mt-1">{renderStars(order.rating)}</div>}
                                    </div>
                                </div>

                                <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-3 lg:space-y-0 lg:space-x-6">
                                    <div className="text-left lg:text-center">
                                        <h3 className="text-lg font-semibold text-gray-900">{order.price}</h3>
                                        <h3 className="text-sm text-gray-600">{order.date}</h3>
                                    </div>

                                    {/* Status and Actions */}
                                    <div className="flex flex-col lg:flex-row lg:items-end gap-3">
                                        <div className="text-left lg:text-right">
                                            <Badge
                                                variant="outline"
                                                className="mb-2">
                                                {order.status}
                                            </Badge>
                                        </div>
                                        <div className="flex flex-col lg:flex-row space-y-2 lg:space-y-0 lg:space-x-2">
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                className="text-gray-600 border-gray-300 hover:bg-gray-50 w-full lg:w-auto">
                                                Return Order
                                            </Button>
                                            <Button
                                                size="sm"
                                                className="bg-primary hover:bg-primary/90 text-white w-full lg:w-auto">
                                                Re-Order
                                            </Button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="text-center py-12">
                    <div className="text-gray-400 mb-4">
                        <Package className="mx-auto h-12 w-12" />
                    </div>
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No order history found</h3>
                    <p className="text-gray-600">Your completed orders will appear here.</p>
                </div>
            )}
        </div>
    )
}

export default OrderHistoryPage
