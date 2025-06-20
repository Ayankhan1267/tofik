'use client'

import { useState } from 'react'
import Image from 'next/image'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Package } from 'lucide-react'

const MySubscriptionPage = () => {
    const [activeTab, setActiveTab] = useState('upcoming')

    // Sample subscription data
    const subscriptionProducts = [
        {
            id: 1,
            name: 'Pure Radiance Oil',
            subscriptionDate: 'Subscribed on May 2025',
            deliveryInfo: 'Delivered 5 times',
            image: '/images/product1.png'
        },
        {
            id: 2,
            name: 'Hair Oil',
            subscriptionDate: 'Subscribed on april 2025',
            deliveryInfo: 'Delivered 5 times',
            image: '/images/product2.png'
        }
    ]

    const upcomingOrders = [
        {
            id: 1,
            productName: 'Pure Radiance Oil',
            price: '₹449',
            originalPrice: '50% off',
            deliveryDate: 'May 20, 2025',
            savings: '₹500',
            image: '/images/product1.png'
        }
    ]

    const pastOrders = [
        // Add past subscription orders here
    ]

    const TabButton = ({ isActive, onClick, children }) => (
        <button
            onClick={onClick}
            className={`flex-1 py-3 px-4 text-sm font-medium rounded-lg transition-colors duration-200 ${
                isActive ? 'bg-[#D4F2F4] text-teal-800 border border-teal-200' : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
            }`}>
            {children}
        </button>
    )

    return (
        <div>
            {/* Header */}
            <div className="bg-[#D4F2F4] px-6 py-4 border-b border-gray-200">
                <h1 className="text-xl font-semibold text-gray-900">My Subscription</h1>
            </div>

            {/* Content */}
            <div className="p-6">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Products Section - Left Side */}
                    <div className="lg:col-span-1">
                        <div className="border border-teal-100 bg-[#D4F2F4] rounded-lg">
                            <h2 className="text-lg font-medium text-gray-900 p-6">Products</h2>
                            <div className="space-y-0 bg-white rounded-b-lg">
                                {subscriptionProducts.map((product, index) => (
                                    <div
                                        key={product.id}
                                        className={`p-4 ${
                                            index !== subscriptionProducts.length - 1 ? 'border-b border-gray-100' : ''
                                        } ${index === 0 ? 'rounded-t-none' : ''} ${index === subscriptionProducts.length - 1 ? 'rounded-b-lg' : ''}`}>
                                        <div className="flex items-center space-x-4">
                                            <div className="relative w-16 h-16 rounded-lg overflow-hidden bg-gray-50 border border-gray-100">
                                                <Image
                                                    src={product.image}
                                                    alt={product.name}
                                                    fill
                                                    className="object-cover"
                                                />
                                            </div>
                                            <div className="flex-1">
                                                <h3 className="font-medium text-gray-900 mb-1">{product.name}</h3>
                                                <p className="text-xs text-gray-600 mb-1">{product.subscriptionDate}</p>
                                                <p className="text-xs text-teal-600 font-medium">{product.deliveryInfo}</p>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Orders Section - Right Side */}
                    <div className="lg:col-span-2">
                        {/* Custom Tabs */}
                        <div className="mb-6">
                            <div className="flex space-x-2 bg-gray-50 p-1 rounded-lg border border-gray-200">
                                <TabButton
                                    isActive={activeTab === 'upcoming'}
                                    onClick={() => setActiveTab('upcoming')}>
                                    Upcoming Orders
                                </TabButton>
                                <TabButton
                                    isActive={activeTab === 'past'}
                                    onClick={() => setActiveTab('past')}>
                                    Past Orders
                                </TabButton>
                            </div>
                        </div>

                        {/* Tab Content */}
                        {activeTab === 'upcoming' && (
                            <div>
                                {upcomingOrders.length > 0 ? (
                                    <div className="space-y-4">
                                        {upcomingOrders.map((order) => (
                                            <div
                                                key={order.id}
                                                className="bg-white border border-gray-200 rounded-lg p-6 hover:shadow-sm transition-shadow duration-200">
                                                <div className="flex items-start justify-between">
                                                    <div className="flex items-start space-x-4">
                                                        <div className="relative w-20 h-20 rounded-lg overflow-hidden bg-gray-50 border border-gray-100">
                                                            <Image
                                                                src={order.image}
                                                                alt={order.productName}
                                                                fill
                                                                className="object-cover"
                                                            />
                                                        </div>
                                                        <div>
                                                            <h3 className="font-medium text-gray-900 mb-1">{order.productName}</h3>
                                                            <div className="flex items-center space-x-2 mb-2">
                                                                <span className="text-lg font-semibold text-gray-900">{order.price}</span>
                                                                <Badge className="bg-green-100 text-green-800 text-xs border-0">
                                                                    {order.originalPrice}
                                                                </Badge>
                                                            </div>
                                                            <p className="text-xs text-gray-600 mb-1">Delivery on {order.deliveryDate}</p>
                                                            <p className="text-xs text-green-600">Till now you have saved {order.savings}</p>
                                                        </div>
                                                    </div>

                                                    <div className="flex items-end flex-col gap-2">
                                                        <Button
                                                            variant="destructive"
                                                            size="sm"
                                                            className="bg-red-500 hover:bg-red-600 text-white">
                                                            Stop Subscription
                                                        </Button>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="text-center py-16 bg-white rounded-lg border border-gray-200">
                                        <div className="text-gray-400 mb-4">
                                            <Package className="mx-auto h-12 w-12" />
                                        </div>
                                        <h3 className="text-lg font-medium text-gray-900 mb-2">No upcoming orders</h3>
                                        <p className="text-gray-600">Your upcoming subscription orders will appear here.</p>
                                    </div>
                                )}
                            </div>
                        )}

                        {activeTab === 'past' && (
                            <div>
                                {pastOrders.length > 0 ? (
                                    <div className="space-y-4">
                                        {pastOrders.map((order) => (
                                            <div
                                                key={order.id}
                                                className="bg-white border border-gray-200 rounded-lg p-6 hover:shadow-sm transition-shadow duration-200">
                                                {/* Past order content */}
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="text-center py-16 bg-white rounded-lg border border-gray-200">
                                        <div className="text-gray-400 mb-4">
                                            <Package className="mx-auto h-12 w-12" />
                                        </div>
                                        <h3 className="text-lg font-medium text-gray-900 mb-2">No past orders</h3>
                                        <p className="text-gray-600">Your past subscription orders will appear here.</p>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    )
}

export default MySubscriptionPage
