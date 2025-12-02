'use client'

import { useState, useCallback, useMemo } from 'react'
import Image from 'next/image'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Package, Clock, CheckCircle, XCircle, Truck, MapPin, Phone, Calendar } from 'lucide-react'
import { useGetOrderHistory, useCancelOrder, useTrackOrder } from '@/hooks/useOrders'
import { toast } from 'sonner'
import { format } from 'date-fns'

const MyOrdersPage = () => {
    const [selectedOrderId, setSelectedOrderId] = useState(null)
    const [showTrackingModal, setShowTrackingModal] = useState(false)
    const [showCancelDialog, setCancelDialog] = useState(false)
    const [cancelReason, setCancelReason] = useState('')

    // Fetch orders data
    const { data: ordersData, isLoading, error, refetch } = useGetOrderHistory()

    // Track order data
    const {
        data: trackingData,
        isLoading: isTrackingLoading,
        refetch: refetchTracking
    } = useTrackOrder(selectedOrderId, {
        enabled: !!selectedOrderId && showTrackingModal
    })

    // Cancel order mutation
    const cancelOrderMutation = useCancelOrder()

    const orders = ordersData?.data?.orders || []

    const getStatusConfig = (status, isPaid) => {
        const configs = {
            pending: {
                color: 'bg-yellow-100 text-yellow-800 border-yellow-200',
                icon: Clock,
                label: 'Pending'
            },
            confirmed: {
                color: 'bg-blue-100 text-blue-800 border-blue-200',
                icon: CheckCircle,
                label: 'Confirmed'
            },
            processing: {
                color: 'bg-orange-100 text-orange-800 border-orange-200',
                icon: Package,
                label: 'Processing'
            },
            shipped: {
                color: 'bg-purple-100 text-purple-800 border-purple-200',
                icon: Truck,
                label: 'Shipped'
            },
            delivered: {
                color: 'bg-green-100 text-green-800 border-green-200',
                icon: CheckCircle,
                label: 'Delivered'
            },
            cancelled: {
                color: 'bg-red-100 text-red-800 border-red-200',
                icon: XCircle,
                label: 'Cancelled'
            }
        }

        const config = configs[status?.toLowerCase()] || configs.pending

        // Override for unpaid orders
        if (!isPaid && (status === 'pending' || status === 'processing')) {
            config.label = 'Payment Pending'
            config.color = 'bg-red-100 text-red-800 border-red-200'
        }

        return config
    }

    const formatPrice = (price, currency = 'INR') => {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: currency,
            maximumFractionDigits: 0
        }).format(price)
    }

    const formatDate = (dateString) => {
        try {
            return format(new Date(dateString), 'MMM dd, yyyy')
        } catch {
            return 'N/A'
        }
    }

    const handleTrackOrder = useCallback((orderId) => {
        setSelectedOrderId(orderId)
        setShowTrackingModal(true)
    }, [])

    const handleCancelOrder = useCallback(
        async (orderId) => {
            if (!cancelReason.trim()) {
                toast.error('Please provide a reason for cancellation')
                return
            }

            try {
                await cancelOrderMutation.mutateAsync({
                    orderId,
                    reason: cancelReason
                })
                setCancelDialog(false)
                setCancelReason('')
                setSelectedOrderId(null)
                refetch()
            } catch (error) {
                console.error('Failed to cancel order:', error)
            }
        },
        [cancelReason, cancelOrderMutation, refetch]
    )

    const openCancelDialog = (orderId) => {
        setSelectedOrderId(orderId)
        setCancelDialog(true)
    }

    const getMainProductImage = (order) => {
        const firstItem = order.items?.[0]
        if (firstItem?.product?.images?.length > 0) {
            const primaryImage = firstItem.product.images.find((img) => img.isPrimary)
            return primaryImage?.url || firstItem.product.images[0]?.url
        }
        return firstItem?.productSnapshot?.image || '/images/product-img.png'
    }

    const getProductName = (order) => {
        const firstItem = order.items?.[0]
        return firstItem?.productSnapshot?.name || firstItem?.product?.name || 'Unknown Product'
    }

    const getVariantInfo = (order) => {
        const firstItem = order.items?.[0]
        const variant = firstItem?.variant
        if (variant?.size) {
            return variant.size
        }
        return 'Standard'
    }

    const normalizeTrackingShipments = (trackingDetails) => {
        if (!trackingDetails) return []
        if (trackingDetails.tracking_data) {
            return [
                {
                    shipmentId: trackingDetails.tracking_data.awb_code || 'N/A',
                    trackingData: trackingDetails.tracking_data
                }
            ]
        }
        return Object.entries(trackingDetails).map(([id, details]) => ({
            shipmentId: id,
            trackingData: details?.tracking_data || {}
        }))
    }

    const shipments = useMemo(() => normalizeTrackingShipments(trackingData?.data?.trackingDetails), [trackingData])

    if (isLoading) {
        return (
            <div className="p-4 lg:p-6 space-y-4">
                {[...Array(3)].map((_, i) => (
                    <div
                        key={i}
                        className="p-4 border border-gray-200 rounded-lg">
                        <div className="flex items-center space-x-4">
                            <Skeleton className="w-20 h-20 rounded-lg" />
                            <div className="flex-1 space-y-2">
                                <Skeleton className="h-4 w-48" />
                                <Skeleton className="h-3 w-24" />
                            </div>
                            <div className="space-y-2">
                                <Skeleton className="h-4 w-20" />
                                <Skeleton className="h-3 w-16" />
                            </div>
                            <div className="space-y-2">
                                <Skeleton className="h-8 w-24" />
                                <Skeleton className="h-6 w-16" />
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        )
    }

    if (error) {
        return (
            <div className="p-4 lg:p-6">
                <div className="text-center py-12">
                    <XCircle className="mx-auto h-12 w-12 text-red-400 mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">Failed to load orders</h3>
                    <p className="text-gray-600 mb-4">Please try again later.</p>
                    <Button
                        onClick={() => refetch()}
                        variant="outline">
                        Retry
                    </Button>
                </div>
            </div>
        )
    }

    return (
        <div className="p-4 lg:p-6">
            {orders.length > 0 && (
                <div className="mb-4 lg:mb-6">
                    <p className="text-sm text-gray-600">{ordersData?.data?.pagination?.totalItems || orders.length} orders found</p>
                </div>
            )}

            {/* Orders List */}
            {orders.length > 0 ? (
                <div className="space-y-4 lg:space-y-6">
                    {orders.map((order) => {
                        const statusConfig = getStatusConfig(order.status, order.isPaid)
                        const StatusIcon = statusConfig.icon
                        const mainImage = getMainProductImage(order)
                        const productName = getProductName(order)
                        const variant = getVariantInfo(order)
                        const itemCount = order.items?.length || 0
                        const totalQuantity = order.items?.reduce((sum, item) => sum + item.quantity, 0) || 0

                        return (
                            <div
                                key={order._id}
                                className="bg-white border border-gray-200 rounded-xl p-4 lg:p-6 shadow-sm hover:shadow-md transition-shadow">
                                {/* Order Header */}
                                <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between mb-4 pb-4 border-b border-gray-100">
                                    <div className="flex items-center space-x-3 mb-3 lg:mb-0">
                                        <StatusIcon className="w-5 h-5 text-gray-600" />
                                        <div>
                                            <p className="font-medium text-gray-900">Order #{order.orderNumber}</p>
                                            <p className="text-sm text-gray-500">{formatDate(order.createdAt)}</p>
                                        </div>
                                    </div>
                                    <Badge className={`${statusConfig.color} border font-medium w-fit`}>{statusConfig.label}</Badge>
                                </div>

                                {/* Product Info */}
                                <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between">
                                    <div className="flex items-center space-x-4 mb-4 lg:mb-0">
                                        <div className="relative w-16 h-16 lg:w-20 lg:h-20 rounded-lg overflow-hidden bg-gray-50 border border-gray-200">
                                            <Image
                                                src={mainImage}
                                                alt={productName}
                                                fill
                                                className="object-cover"
                                                onError={(e) => {
                                                    e.target.src = '/images/product-img.png'
                                                }}
                                            />
                                        </div>
                                        <div className="flex-1">
                                            <h3 className="font-medium text-gray-900 mb-1">
                                                {productName}
                                                {itemCount > 1 && <span className="text-gray-500 text-sm ml-2">+{itemCount - 1} more</span>}
                                            </h3>
                                            <div className="flex flex-wrap items-center gap-2 text-sm text-gray-600">
                                                <Badge
                                                    variant="outline"
                                                    className="text-xs">
                                                    {variant}
                                                </Badge>
                                                <span>Qty: {totalQuantity}</span>
                                                {order.type === 'subscription' && (
                                                    <Badge
                                                        variant="limited"
                                                        className="text-xs">
                                                        Subscription
                                                    </Badge>
                                                )}
                                            </div>
                                        </div>
                                    </div>

                                    {/* Price and Actions */}
                                    <div className="flex flex-col lg:items-end space-y-3">
                                        <div className="text-left lg:text-right">
                                            <p className="text-lg font-semibold text-gray-900">
                                                {formatPrice(order.pricing.total, order.pricing.currency)}
                                            </p>
                                            {order.pricing.shippingCharges > 0 && (
                                                <p className="text-xs text-gray-500">+{formatPrice(order.pricing.shippingCharges)} shipping</p>
                                            )}
                                        </div>

                                        {/* Action Buttons */}
                                        <div className="flex flex-col lg:flex-row items-stretch lg:items-center space-y-2 lg:space-y-0 lg:space-x-2">
                                            {order.canBeCancelled && order.status !== 'cancelled' && (
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    onClick={() => openCancelDialog(order._id)}
                                                    className="text-red-600 border-red-200 hover:bg-red-50 w-full lg:w-auto"
                                                    disabled={cancelOrderMutation.isPending}>
                                                    Cancel
                                                </Button>
                                            )}

                                            <Button
                                                size="sm"
                                                onClick={() => handleTrackOrder(order._id)}
                                                className="bg-primary hover:bg-primary/90 text-white w-full lg:w-auto">
                                                <Truck className="w-4 h-4 mr-1" />
                                                Track
                                            </Button>
                                        </div>
                                    </div>
                                </div>

                                {/* Shipping Address (condensed) */}
                                {order.shippingAddress && (
                                    <div className="mt-4 pt-4 border-t border-gray-100">
                                        <div className="flex items-center text-sm text-gray-600">
                                            <MapPin className="w-4 h-4 mr-2 text-gray-400" />
                                            <span>
                                                {order.shippingAddress.contactName} • {order.shippingAddress.city}, {order.shippingAddress.state}{' '}
                                                {order.shippingAddress.pincode}
                                            </span>
                                        </div>
                                    </div>
                                )}
                            </div>
                        )
                    })}

                    {/* Pagination info */}
                    {ordersData?.data?.pagination && (
                        <div className="text-center text-sm text-gray-500 mt-8">
                            Showing {orders.length} of {ordersData.data.pagination.totalItems} orders
                        </div>
                    )}
                </div>
            ) : (
                <div className="text-center py-12">
                    <div className="text-gray-400 mb-4">
                        <Package className="mx-auto h-12 w-12" />
                    </div>
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No orders found</h3>
                    <p className="text-gray-600">You haven't placed any orders yet.</p>
                </div>
            )}

            {/* Tracking Modal */}
            <Dialog
                open={showTrackingModal}
                onOpenChange={setShowTrackingModal}>
                <DialogContent className="max-w-2xl">
                    <DialogHeader>
                        <DialogTitle>Track Your Order</DialogTitle>
                    </DialogHeader>

                    {isTrackingLoading ? (
                        <div className="space-y-4">
                            <Skeleton className="h-4 w-full" />
                            <Skeleton className="h-4 w-3/4" />
                            <Skeleton className="h-20 w-full" />
                        </div>
                    ) : trackingData?.data ? (
                        <div className="space-y-4 max-sm:w-[90vw]">
                            <div className="bg-gray-50 rounded-lg p-4">
                                <h4 className="font-medium mb-2">Order ID: {trackingData.data.orderId}</h4>

                                {shipments.length === 0 && (
                                    <div className="text-center py-6">
                                        <Clock className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                                        <p className="text-sm text-gray-600">No tracking information available yet.</p>
                                    </div>
                                )}

                                {shipments.map(({ shipmentId, trackingData: td }, idx) => (
                                    <div
                                        key={`${shipmentId}-${idx}`}
                                        className="space-y-3">
                                        <div className="flex justify-between items-center">
                                            <span className="text-sm font-medium">Shipment: {td.awb_code || shipmentId}</span>
                                        </div>

                                        {td.track_url ? (
                                            <div className="rounded-md border border-teal-200 bg-teal-50 p-3 text-sm">
                                                <p className="text-teal-800">
                                                    Your shipment is in transit. Click the link to view full tracking details:
                                                </p>
                                                <a
                                                    href={td.track_url}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="text-teal-700 underline break-all">
                                                    {td.track_url}
                                                </a>
                                            </div>
                                        ) : td.error ? (
                                            <div className="text-center py-6">
                                                <Clock className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                                                <p className="text-sm text-gray-600">{td.error}</p>
                                            </div>
                                        ) : (
                                            <div className="space-y-2">
                                                {td.shipment_track?.map((track, index) => (
                                                    <div
                                                        key={index}
                                                        className="border-l-2 border-gray-200 pl-4 pb-2">
                                                        <p className="text-sm font-medium">{track.current_status || 'Order Placed'}</p>
                                                        {track.updated_time_stamp && (
                                                            <p className="text-xs text-gray-500">{formatDate(track.updated_time_stamp)}</p>
                                                        )}
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>

                            <div className="flex justify-end">
                                <Button
                                    variant="outline"
                                    onClick={() => refetchTracking()}
                                    size="sm">
                                    Refresh
                                </Button>
                            </div>
                        </div>
                    ) : (
                        <div className="text-center py-6">
                            <p className="text-gray-600">No tracking information available</p>
                        </div>
                    )}
                </DialogContent>
            </Dialog>

            {/* Cancel Order Dialog */}
            <Dialog
                open={showCancelDialog}
                onOpenChange={setCancelDialog}>
                <DialogContent className="max-w-2xl">
                    <DialogHeader>
                        <DialogTitle>Cancel Order</DialogTitle>
                    </DialogHeader>

                    <div className="space-y-4">
                        <p className="text-gray-600">Please provide a reason for cancelling this order:</p>

                        <textarea
                            className="w-full p-3 border border-gray-300 rounded-lg resize-none"
                            rows={3}
                            value={cancelReason}
                            onChange={(e) => setCancelReason(e.target.value)}
                            placeholder="Enter cancellation reason..."
                        />

                        <div className="flex flex-col lg:flex-row justify-end space-y-2 lg:space-y-0 lg:space-x-2">
                            <Button
                                variant="outline"
                                onClick={() => {
                                    setCancelDialog(false)
                                    setCancelReason('')
                                    setSelectedOrderId(null)
                                }}
                                className="w-full lg:w-auto">
                                Keep Order
                            </Button>
                            <Button
                                onClick={() => handleCancelOrder(selectedOrderId)}
                                disabled={!cancelReason.trim() || cancelOrderMutation.isPending}
                                className="bg-red-600 hover:bg-red-700 text-white w-full lg:w-auto">
                                {cancelOrderMutation.isPending ? 'Cancelling...' : 'Cancel Order'}
                            </Button>
                        </div>
                    </div>
                </DialogContent>
            </Dialog>
        </div>
    )
}

export default MyOrdersPage
