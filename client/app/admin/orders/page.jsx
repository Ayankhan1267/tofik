'use client'

import { useState, useEffect, useMemo } from 'react'
import { useGetAdminOrders } from '@/hooks/useAdminOrders'
import { useAdminCancelOrder } from '@/hooks/useOrders'
import {
    Search,
    Filter,
    Eye,
    Package,
    User,
    Calendar,
    MapPin,
    Phone,
    Mail,
    CreditCard,
    Truck,
    CheckCircle,
    XCircle,
    Clock,
    AlertCircle,
    Download,
    RefreshCw,
    Ban,
    MoreHorizontal,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import { Switch } from '@/components/ui/switch'
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import { apiClient } from '@/lib/api'
import { format } from 'date-fns'
import Image from 'next/image'
import * as XLSX from 'xlsx'
import { saveAs } from 'file-saver'
import { toast } from 'sonner'

// Status configurations
const statusConfigs = {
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

// Payment status configurations
const paymentStatusConfigs = {
    pending: {
        color: 'bg-yellow-100 text-yellow-800 border-yellow-200',
        label: 'Pending'
    },
    success: {
        color: 'bg-green-100 text-green-800 border-green-200',
        label: 'Paid'
    },
    failed: {
        color: 'bg-red-100 text-red-800 border-red-200',
        label: 'Failed'
    }
}


export default function OrdersPage() {
    const [selectedOrder, setSelectedOrder] = useState(null)
    const [showOrderDetails, setShowOrderDetails] = useState(false)
    const [isExporting, setIsExporting] = useState(false)
    const [exportProgress, setExportProgress] = useState({ current: 0, total: 0 })

    // Cancel order dialog state
    const [showCancelDialog, setShowCancelDialog] = useState(false)
    const [orderToCancel, setOrderToCancel] = useState(null)
    const [cancelReason, setCancelReason] = useState('')
    const [processRefund, setProcessRefund] = useState(false)
    const [filters, setFilters] = useState({
        search: '',
        status: '',
        paymentStatus: '',
        type: '',
        page: 1,
        limit: 20,
        sortBy: 'createdAt',
        sortOrder: 'desc',
        startDate: '',
        endDate: '',
        productId: '',
        customerId: '',
        source: ''
    })

    // Fetch orders data
    const { data: ordersData, isLoading, error, refetch } = useGetAdminOrders(filters)

    // Cancel order mutation
    const cancelOrderMutation = useAdminCancelOrder()

    const orders = ordersData?.data?.orders || []
    const pagination = ordersData?.data?.pagination

    // Format price
    const formatPrice = (price, currency = 'INR') => {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: currency,
            maximumFractionDigits: 0
        }).format(price)
    }

    // Format date - using a consistent format to avoid hydration issues
    const formatDate = (dateString) => {
        try {
            // Use a consistent format that doesn't depend on locale
            return format(new Date(dateString), 'MMM dd, yyyy')
        } catch {
            return 'N/A'
        }
    }

    // Get main product info
    const getMainProductInfo = (order) => {
        const firstItem = order.items?.[0]
        if (!firstItem) return { name: 'N/A', image: '/images/product-img.png' }

        const image =
            firstItem.product?.images?.find((img) => img.isPrimary)?.url ||
            firstItem.product?.images?.[0]?.url ||
            firstItem.productSnapshot?.image ||
            '/images/product-img.png'

        return {
            name: firstItem.productSnapshot?.name || firstItem.product?.name || 'Unknown Product',
            image,
            quantity: firstItem.quantity,
            variant: firstItem.variant?.size || 'Standard'
        }
    }

    // Handle filter changes
    const handleFilterChange = (key, value) => {
        setFilters((prev) => ({
            ...prev,
            [key]: value === 'all' ? '' : value,
            page: 1 // Reset to first page when filters change
        }))
    }

    // Handle search
    const handleSearch = (value) => {
        handleFilterChange('search', value)
    }

    // Handle pagination
    const handlePageChange = (page) => {
        setFilters((prev) => ({ ...prev, page }))
    }

    // Handle order details view
    const handleViewOrder = (order) => {
        setSelectedOrder(order)
        setShowOrderDetails(true)
    }

    // Handle cancel order dialog
    const handleCancelOrder = (order) => {
        setOrderToCancel(order)
        setCancelReason('')
        setProcessRefund(false)
        setShowCancelDialog(true)
    }

    // Handle cancel order confirmation
    const handleConfirmCancel = async () => {
        if (!orderToCancel || !cancelReason.trim()) {
            toast.error('Cancellation reason is required')
            return
        }

        try {
            await cancelOrderMutation.mutateAsync({
                orderId: orderToCancel._id,
                reason: cancelReason.trim(),
                processRefund
            })

            // Close dialog and reset state
            setShowCancelDialog(false)
            setOrderToCancel(null)
            setCancelReason('')
            setProcessRefund(false)

            // Refresh orders list
            refetch()
        } catch (error) {
            // Error is already handled by the mutation hook
            console.error('Cancel order error:', error)
        }
    }

    // Check if order can be cancelled
    const canCancelOrder = (order) => {
        const cancelableStatuses = ['pending', 'confirmed', 'processing']
        return cancelableStatuses.includes(order.status) && !order.cancellation
    }

    // Export orders to Excel
    const handleExportOrders = async () => {
        setIsExporting(true)
        setExportProgress({ current: 0, total: 0 })
        try {
            // Base filters for export
            const baseFilters = {
                limit: 100,
                sortBy: 'createdAt',
                sortOrder: 'desc'
            }

            // Only add filters that have values
            if (filters.search) baseFilters.search = filters.search
            if (filters.status) baseFilters.status = filters.status
            if (filters.paymentStatus) baseFilters.paymentStatus = filters.paymentStatus
            if (filters.type) baseFilters.type = filters.type
            if (filters.source) baseFilters.source = filters.source
            if (filters.productId) baseFilters.productId = filters.productId
            if (filters.customerId) baseFilters.customerId = filters.customerId
            if (filters.startDate) baseFilters.startDate = filters.startDate
            if (filters.endDate) baseFilters.endDate = filters.endDate

            // Fetch all orders in batches (max 100 per request)
            let allOrders = []
            let currentPage = 1
            let hasMorePages = true
            let totalPages = 0

            console.log('Starting export with filters:', baseFilters)

            // First, get the first page to determine total pages
            const firstPageFilters = { ...baseFilters, page: 1 }
            const firstPageParams = new URLSearchParams()
            Object.entries(firstPageFilters).forEach(([key, value]) => {
                if (value !== undefined && value !== null && value !== '') {
                    firstPageParams.append(key, value)
                }
            })

            const firstResponse = await apiClient.get(`/admin/orders?${firstPageParams.toString()}`)
            const firstPageOrders = firstResponse.data?.orders || []
            const pagination = firstResponse.data?.pagination
            totalPages = pagination?.total || 1

            allOrders = [...firstPageOrders]
            setExportProgress({ current: 1, total: totalPages })

            // Fetch remaining pages
            while (currentPage < totalPages && currentPage < 50) {
                currentPage++
                const exportFilters = { ...baseFilters, page: currentPage }
                const searchParams = new URLSearchParams()
                Object.entries(exportFilters).forEach(([key, value]) => {
                    if (value !== undefined && value !== null && value !== '') {
                        searchParams.append(key, value)
                    }
                })

                console.log(`Fetching page ${currentPage}/${totalPages}...`)
                const response = await apiClient.get(`/admin/orders?${searchParams.toString()}`)
                const pageOrders = response.data?.orders || []

                allOrders = [...allOrders, ...pageOrders]
                setExportProgress({ current: currentPage, total: totalPages })

                // Safety check to prevent infinite loops
                if (currentPage >= 50) {
                    console.warn('Reached maximum page limit (50), stopping export')
                    break
                }
            }

            console.log(`Total orders fetched: ${allOrders.length}`)

            // Prepare data for Excel
            const excelData = allOrders.map((order) => {
                const productInfo = getMainProductInfo(order)
                const statusConfig = statusConfigs[order.status?.toLowerCase()] || statusConfigs.pending
                const paymentConfig = paymentStatusConfigs[order.payment?.status] || paymentStatusConfigs.pending

                // Get all products in the order
                const products =
                    order.items?.map((item) => ({
                        name: item.productSnapshot?.name || item.product?.name || 'Unknown Product',
                        variant: item.variant?.size || 'Standard',
                        sku: item.variant?.sku || 'N/A',
                        quantity: item.quantity,
                        price: item.price.final,
                        total: item.price.final * item.quantity
                    })) || []

                return {
                    // Order Information
                    'Order ID': order._id,
                    'Order Number': order.orderNumber,
                    'Order Type': order.type === 'subscription' ? 'Subscription' : 'One Time',
                    'Order Status': statusConfig.label,
                    'Created Date': formatDate(order.createdAt),
                    'Updated Date': formatDate(order.updatedAt),

                    // Customer Information
                    'Customer Name': `${order.user?.firstName || ''} ${order.user?.lastName || ''}`.trim(),
                    'Customer Phone': order.user?.phoneNumber || 'N/A',
                    'Customer Email': order.user?.email || 'N/A',

                    // Product Information
                    'Main Product': productInfo.name,
                    'Product Variant': productInfo.variant,
                    'Total Quantity': order.items?.reduce((sum, item) => sum + item.quantity, 0) || 0,
                    'Number of Items': order.items?.length || 0,

                    // Pricing Information
                    Subtotal: order.pricing.subtotal,
                    'Shipping Charges': order.pricing.shippingCharges,
                    'Coupon Discount': order.pricing.couponDiscount,
                    'Subscription Discount': order.pricing.subscriptionDiscount,
                    Taxes: order.pricing.taxes,
                    'Total Amount': order.pricing.total,
                    Currency: order.pricing.currency,

                    // Payment Information
                    'Payment Method': order.payment?.method || 'N/A',
                    'Payment Status': paymentConfig.label,
                    'Payment ID': order.payment?.razorpay?.paymentId || 'N/A',
                    'Paid Date': order.payment?.paidAt ? formatDate(order.payment.paidAt) : 'N/A',

                    // Shipping Information
                    'Shipping Address': order.shippingAddress?.street || 'N/A',
                    'Shipping City': order.shippingAddress?.city || 'N/A',
                    'Shipping State': order.shippingAddress?.state || 'N/A',
                    'Shipping Pincode': order.shippingAddress?.pincode || 'N/A',
                    'Shipping Country': order.shippingAddress?.country || 'N/A',
                    'Contact Name': order.shippingAddress?.contactName || 'N/A',
                    'Contact Phone': order.shippingAddress?.contactPhone || 'N/A',
                    'Delivery Instructions': order.shippingAddress?.deliveryInstructions || 'N/A',
                    Landmark: order.shippingAddress?.landmark || 'N/A',

                    // Cancellation Information
                    Cancelled: order.cancellation ? 'Yes' : 'No',
                    'Cancelled Date': order.cancellation?.cancelledAt ? formatDate(order.cancellation.cancelledAt) : 'N/A',
                    'Cancelled By': order.cancellation?.cancelledBy || 'N/A',
                    'Cancellation Reason': order.cancellation?.reason || 'N/A',
                    'Refund Status': order.cancellation?.refundStatus || 'N/A',

                    // Additional Information
                    'Can Be Cancelled': order.canBeCancelled ? 'Yes' : 'No',
                    'Is Paid': order.isPaid ? 'Yes' : 'No',
                    'Is Subscription': order.isSubscription ? 'Yes' : 'No',
                    'Total Savings': order.totalSavings || 0,

                    // Product Details (JSON string for reference)
                    'All Products': JSON.stringify(products)
                }
            })

            // Create workbook and worksheet
            const workbook = XLSX.utils.book_new()
            const worksheet = XLSX.utils.json_to_sheet(excelData)

            // Auto-size columns
            const columnWidths = [
                { wch: 25 }, // Order ID
                { wch: 20 }, // Order Number
                { wch: 15 }, // Order Type
                { wch: 15 }, // Order Status
                { wch: 15 }, // Created Date
                { wch: 15 }, // Updated Date
                { wch: 25 }, // Customer Name
                { wch: 20 }, // Customer Phone
                { wch: 30 }, // Customer Email
                { wch: 30 }, // Main Product
                { wch: 15 }, // Product Variant
                { wch: 15 }, // Total Quantity
                { wch: 15 }, // Number of Items
                { wch: 15 }, // Subtotal
                { wch: 15 }, // Shipping Charges
                { wch: 15 }, // Coupon Discount
                { wch: 20 }, // Subscription Discount
                { wch: 10 }, // Taxes
                { wch: 15 }, // Total Amount
                { wch: 10 }, // Currency
                { wch: 15 }, // Payment Method
                { wch: 15 }, // Payment Status
                { wch: 25 }, // Payment ID
                { wch: 15 }, // Paid Date
                { wch: 40 }, // Shipping Address
                { wch: 20 }, // Shipping City
                { wch: 20 }, // Shipping State
                { wch: 15 }, // Shipping Pincode
                { wch: 15 }, // Shipping Country
                { wch: 25 }, // Contact Name
                { wch: 20 }, // Contact Phone
                { wch: 30 }, // Delivery Instructions
                { wch: 20 }, // Landmark
                { wch: 10 }, // Cancelled
                { wch: 15 }, // Cancelled Date
                { wch: 15 }, // Cancelled By
                { wch: 30 }, // Cancellation Reason
                { wch: 15 }, // Refund Status
                { wch: 15 }, // Can Be Cancelled
                { wch: 10 }, // Is Paid
                { wch: 15 }, // Is Subscription
                { wch: 15 }, // Total Savings
                { wch: 50 } // All Products
            ]
            worksheet['!cols'] = columnWidths

            // Add worksheet to workbook
            XLSX.utils.book_append_sheet(workbook, worksheet, 'Orders')

            // Generate filename with current date
            const now = new Date()
            const dateStr = format(now, 'yyyy-MM-dd_HH-mm')
            const filename = `orders_export_${dateStr}.xlsx`

            // Save file
            const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' })
            const blob = new Blob([excelBuffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
            saveAs(blob, filename)

            toast.success(`Successfully exported ${allOrders.length} orders to Excel!`)
        } catch (error) {
            console.error('Export failed:', error)
            console.error('Error details:', {
                message: error.message,
                stack: error.stack,
                response: error.response
            })

            let errorMessage = 'Failed to export orders'
            if (error.message) {
                errorMessage += `: ${error.message}`
            }

            toast.error(errorMessage, {
                description: 'Please check the console for more details'
            })
        } finally {
            setIsExporting(false)
        }
    }

    // Calculate summary stats
    const summaryStats = useMemo(() => {
        if (!orders.length) return {}

        const totalRevenue = orders.reduce((sum, order) => {
            return sum + (order.isPaid ? order.pricing.total : 0)
        }, 0)

        const statusCounts = orders.reduce((acc, order) => {
            acc[order.status] = (acc[order.status] || 0) + 1
            return acc
        }, {})

        const paymentCounts = orders.reduce((acc, order) => {
            acc[order.payment?.status || 'pending'] = (acc[order.payment?.status || 'pending'] || 0) + 1
            return acc
        }, {})

        return {
            totalOrders: orders.length,
            totalRevenue,
            statusCounts,
            paymentCounts
        }
    }, [orders])

    if (error) {
        return (
            <div className="p-6">
                <Card>
                    <CardContent className="p-6">
                        <div className="text-center py-8">
                            <AlertCircle className="w-12 h-12 text-red-400 mx-auto mb-4" />
                            <h3 className="text-lg font-medium text-gray-900 mb-2">Failed to load orders</h3>
                            <p className="text-gray-600 mb-4">Please try again later.</p>
                            <Button
                                onClick={() => refetch()}
                                variant="outline">
                                <RefreshCw className="w-4 h-4 mr-2" />
                                Retry
                            </Button>
                        </div>
                    </CardContent>
                </Card>
            </div>
        )
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Orders Management</h1>
                    <p className="text-muted-foreground">Manage and track all customer orders</p>
                </div>
                <div className="flex items-center space-x-2">
                    <Button
                        variant="outline"
                        onClick={() => refetch()}>
                        <RefreshCw className="w-4 h-4 mr-2" />
                        Refresh
                    </Button>
                    <Button
                        onClick={handleExportOrders}
                        disabled={isExporting || isLoading}>
                        <Download className="w-4 h-4 mr-2" />
                        {isExporting ? `Exporting... ${exportProgress.current}/${exportProgress.total}` : 'Export'}
                    </Button>
                </div>
            </div>

            {/* Summary Stats */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total Orders</CardTitle>
                        <Package className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{summaryStats.totalOrders || 0}</div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
                        <CreditCard className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{formatPrice(summaryStats.totalRevenue || 0)}</div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Paid Orders</CardTitle>
                        <CheckCircle className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{summaryStats.paymentCounts?.success || 0}</div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Pending Payment</CardTitle>
                        <Clock className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{summaryStats.paymentCounts?.pending || 0}</div>
                    </CardContent>
                </Card>
            </div>

            {/* Filters */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Filter className="h-5 w-5" />
                        Filters & Search
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                        {/* 1. Search */}
                        <div className="space-y-2 lg:col-span-2">
                            <label className="text-sm font-medium">Search Orders</label>
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                                <Input
                                    placeholder="Order #, Customer Name, Phone..."
                                    value={filters.search}
                                    onChange={(e) => handleSearch(e.target.value)}
                                    className="pl-10"
                                />
                            </div>
                        </div>

                        {/* 2. Start Date */}
                        <div className="space-y-2">
                            <label className="text-sm font-medium">From Date</label>
                            <div className="relative">
                                <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                                <Input
                                    type="date"
                                    value={filters.startDate}
                                    onChange={(e) => handleFilterChange('startDate', e.target.value)}
                                    className="pl-10"
                                />
                            </div>
                        </div>

                        {/* 3. End Date */}
                        <div className="space-y-2">
                            <label className="text-sm font-medium">To Date</label>
                            <div className="relative">
                                <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                                <Input
                                    type="date"
                                    value={filters.endDate}
                                    onChange={(e) => handleFilterChange('endDate', e.target.value)}
                                    className="pl-10"
                                />
                            </div>
                        </div>

                        {/* 4. Order Source */}
                        <div className="space-y-2">
                            <label className="text-sm font-medium">Order Source</label>
                            <Select
                                value={filters.source || 'all'}
                                onValueChange={(value) => handleFilterChange('source', value)}>
                                <SelectTrigger>
                                    <SelectValue placeholder="All Sources" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">All Sources</SelectItem>
                                    <SelectItem value="website">Website</SelectItem>
                                    <SelectItem value="admin">Admin</SelectItem>
                                    <SelectItem value="skin-specialist">Skin Specialist</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        {/* 5. Product ID Filter */}
                        <div className="space-y-2">
                            <label className="text-sm font-medium">Product ID</label>
                            <Input
                                placeholder="Enter Product ID..."
                                value={filters.productId}
                                onChange={(e) => handleFilterChange('productId', e.target.value)}
                            />
                        </div>

                        {/* 6. Customer ID Filter */}
                        <div className="space-y-2">
                            <label className="text-sm font-medium">Customer ID</label>
                            <Input
                                placeholder="Enter Customer ID..."
                                value={filters.customerId}
                                onChange={(e) => handleFilterChange('customerId', e.target.value)}
                            />
                        </div>

                        {/* 7. Status Filter */}
                        <div className="space-y-2">
                            <label className="text-sm font-medium">Status</label>
                            <Select
                                value={filters.status || 'all'}
                                onValueChange={(value) => handleFilterChange('status', value)}>
                                <SelectTrigger>
                                    <SelectValue placeholder="All Statuses" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">All Statuses</SelectItem>
                                    {Object.entries(statusConfigs).map(([key, config]) => (
                                        <SelectItem key={key} value={key}>{config.label}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        {/* 8. Payment Status */}
                        <div className="space-y-2">
                            <label className="text-sm font-medium">Payment</label>
                            <Select
                                value={filters.paymentStatus || 'all'}
                                onValueChange={(value) => handleFilterChange('paymentStatus', value)}>
                                <SelectTrigger>
                                    <SelectValue placeholder="All Payments" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">All Payments</SelectItem>
                                    {Object.entries(paymentStatusConfigs).map(([key, config]) => (
                                        <SelectItem key={key} value={key}>{config.label}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        {/* 9. Sort By */}
                        <div className="space-y-2">
                            <label className="text-sm font-medium">Sort By</label>
                            <Select
                                value={`${filters.sortBy}-${filters.sortOrder}`}
                                onValueChange={(value) => {
                                    const [sortBy, sortOrder] = value.split('-')
                                    handleFilterChange('sortBy', sortBy)
                                    handleFilterChange('sortOrder', sortOrder)
                                }}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Sort By" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="createdAt-desc">Newest First</SelectItem>
                                    <SelectItem value="createdAt-asc">Oldest First</SelectItem>
                                    <SelectItem value="pricing.total-desc">Highest Amount</SelectItem>
                                    <SelectItem value="pricing.total-asc">Lowest Amount</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Orders Table */}
            <Card>
                <CardHeader>
                    <CardTitle>Orders</CardTitle>
                    <CardDescription>{pagination?.totalItems || 0} total orders</CardDescription>
                </CardHeader>
                <CardContent>
                    {isLoading ? (
                        <div className="space-y-4">
                            {[...Array(5)].map((_, i) => (
                                <div
                                    key={i}
                                    className="flex items-center space-x-4 p-4 border rounded-lg">
                                    <Skeleton className="w-12 h-12 rounded-lg" />
                                    <div className="flex-1 space-y-2">
                                        <Skeleton className="h-4 w-48" />
                                        <Skeleton className="h-3 w-32" />
                                    </div>
                                    <div className="space-y-2">
                                        <Skeleton className="h-4 w-20" />
                                        <Skeleton className="h-6 w-16" />
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Order</TableHead>
                                        <TableHead>Customer</TableHead>
                                        <TableHead>Product</TableHead>
                                        <TableHead>Amount</TableHead>
                                        <TableHead>Status</TableHead>
                                        <TableHead>Source</TableHead>
                                        <TableHead>Payment</TableHead>
                                        <TableHead>Date</TableHead>
                                        <TableHead>Actions</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {orders.map((order) => {
                                        const productInfo = getMainProductInfo(order)
                                        const statusConfig = statusConfigs[order.status?.toLowerCase()] || statusConfigs.pending
                                        const paymentConfig = paymentStatusConfigs[order.payment?.status] || paymentStatusConfigs.pending
                                        const StatusIcon = statusConfig.icon

                                        return (
                                            <TableRow
                                                key={order._id}
                                                className="hover:bg-gray-50">
                                                <TableCell>
                                                    <div>
                                                        <p className="font-medium text-gray-900">#{order.orderNumber}</p>
                                                        <p className="text-sm text-gray-500">
                                                            {order.type === 'subscription' ? 'Subscription' : 'One Time'}
                                                        </p>
                                                    </div>
                                                </TableCell>

                                                <TableCell>
                                                    <div>
                                                        <p className="font-medium text-gray-900">
                                                            {order.user?.firstName} {order.user?.lastName}
                                                        </p>
                                                        <p className="text-sm text-gray-500">{order.user?.phoneNumber}</p>
                                                    </div>
                                                </TableCell>

                                                <TableCell>
                                                    <div className="flex items-center space-x-3">
                                                        <div className="relative w-10 h-10 rounded-lg overflow-hidden bg-gray-100">
                                                            <Image
                                                                src={productInfo.image}
                                                                alt={productInfo.name}
                                                                fill
                                                                className="object-cover"
                                                                onError={(e) => {
                                                                    e.target.src = '/images/product-img.png'
                                                                }}
                                                            />
                                                        </div>
                                                        <div>
                                                            <p className="font-medium text-gray-900 text-sm">{productInfo.name}</p>
                                                            <p className="text-xs text-gray-500">
                                                                Qty: {productInfo.quantity} • {productInfo.variant}
                                                            </p>
                                                        </div>
                                                    </div>
                                                </TableCell>

                                                <TableCell>
                                                    <div>
                                                        <p className="font-medium text-gray-900">
                                                            {formatPrice(order.pricing.total, order.pricing.currency)}
                                                        </p>
                                                        {order.pricing.shippingCharges > 0 && (
                                                            <p className="text-xs text-gray-500">
                                                                +{formatPrice(order.pricing.shippingCharges)} shipping
                                                            </p>
                                                        )}
                                                    </div>
                                                </TableCell>

                                                <TableCell>
                                                    <Badge className={`${statusConfig.color} border`}>
                                                        <StatusIcon className="w-3 h-3 mr-1" />
                                                        {statusConfig.label}
                                                    </Badge>
                                                </TableCell>
                                                <TableCell>
                                                    <Badge variant="secondary" className="capitalize text-[10px]">
                                                        {order.source || 'website'}
                                                    </Badge>
                                                </TableCell>

                                                <TableCell>
                                                    <Badge className={`${paymentConfig.color} border`}>{paymentConfig.label}</Badge>
                                                </TableCell>

                                                <TableCell>
                                                    <div>
                                                        <p className="text-sm text-gray-900">{formatDate(order.createdAt)}</p>
                                                    </div>
                                                </TableCell>

                                                <TableCell className="text-right">
                                                    <DropdownMenu>
                                                        <DropdownMenuTrigger asChild>
                                                            <Button
                                                                variant="ghost"
                                                                size="sm"
                                                                disabled={cancelOrderMutation.isPending}>
                                                                <MoreHorizontal className="w-4 h-4" />
                                                            </Button>
                                                        </DropdownMenuTrigger>
                                                        <DropdownMenuContent align="end">
                                                            <DropdownMenuLabel>Actions</DropdownMenuLabel>
                                                            <DropdownMenuSeparator />
                                                            <DropdownMenuItem onClick={() => handleViewOrder(order)}>
                                                                <Eye className="w-4 h-4 mr-2" />
                                                                View Details
                                                            </DropdownMenuItem>
                                                            {canCancelOrder(order) && (
                                                                <>
                                                                    <DropdownMenuSeparator />
                                                                    <DropdownMenuItem
                                                                        className="text-red-600"
                                                                        onClick={() => handleCancelOrder(order)}
                                                                        disabled={cancelOrderMutation.isPending}>
                                                                        <Ban className="w-4 h-4 mr-2" />
                                                                        Cancel Order
                                                                    </DropdownMenuItem>
                                                                </>
                                                            )}
                                                        </DropdownMenuContent>
                                                    </DropdownMenu>
                                                </TableCell>
                                            </TableRow>
                                        )
                                    })}
                                </TableBody>
                            </Table>
                        </div>
                    )}

                    {/* Pagination */}
                    {pagination && pagination.total > 1 && (
                        <div className="flex items-center justify-between mt-6">
                            <p className="text-sm text-muted-foreground">
                                Showing {(pagination.current - 1) * pagination.count + 1} to{' '}
                                {Math.min(pagination.current * pagination.count, pagination.totalItems)} of {pagination.totalItems} orders
                            </p>

                            <div className="flex items-center space-x-2">
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => handlePageChange(pagination.current - 1)}
                                    disabled={pagination.current <= 1}>
                                    Previous
                                </Button>

                                <span className="text-sm text-muted-foreground">
                                    Page {pagination.current} of {pagination.total}
                                </span>

                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => handlePageChange(pagination.current + 1)}
                                    disabled={pagination.current >= pagination.total}>
                                    Next
                                </Button>
                            </div>
                        </div>
                    )}
                </CardContent>
            </Card>

            {/* Order Details Modal */}
            <Dialog
                open={showOrderDetails}
                onOpenChange={setShowOrderDetails}>
                <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle>Order Details - #{selectedOrder?.orderNumber}</DialogTitle>
                    </DialogHeader>

                    {selectedOrder && (
                        <div className="space-y-6">
                            {/* Order Summary */}
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <Card>
                                    <CardContent className="p-4">
                                        <h4 className="font-medium mb-2">Order Information</h4>
                                        <div className="space-y-1 text-sm">
                                            <p>
                                                <span className="text-gray-600">Order ID:</span> {selectedOrder._id}
                                            </p>
                                            <p>
                                                <span className="text-gray-600">Order Number:</span> {selectedOrder.orderNumber}
                                            </p>
                                            <p>
                                                <span className="text-gray-600">Type:</span>{' '}
                                                {selectedOrder.type === 'subscription' ? 'Subscription' : 'One Time'}
                                            </p>
                                            <p>
                                                <span className="text-gray-600">Source:</span>{' '}
                                                <Badge variant="outline" className="capitalize ml-1 text-[10px] py-0 h-5">
                                                    {selectedOrder.source || 'website'}
                                                </Badge>
                                            </p>
                                            <p>
                                                <span className="text-gray-600">Created:</span> {formatDate(selectedOrder.createdAt)}
                                            </p>
                                            <p>
                                                <span className="text-gray-600">Updated:</span> {formatDate(selectedOrder.updatedAt)}
                                            </p>
                                        </div>
                                    </CardContent>
                                </Card>

                                <Card>
                                    <CardContent className="p-4">
                                        <h4 className="font-medium mb-2">Customer Information</h4>
                                        <div className="space-y-1 text-sm">
                                            <p>
                                                <span className="text-gray-600">Name:</span> {selectedOrder.user?.firstName}{' '}
                                                {selectedOrder.user?.lastName}
                                            </p>
                                            <p>
                                                <span className="text-gray-600">Phone:</span> {selectedOrder.user?.phoneNumber}
                                            </p>
                                            <p>
                                                <span className="text-gray-600">Email:</span> {selectedOrder.user?.email}
                                            </p>
                                        </div>
                                    </CardContent>
                                </Card>

                                <Card>
                                    <CardContent className="p-4">
                                        <h4 className="font-medium mb-2">Payment Information</h4>
                                        <div className="space-y-1 text-sm">
                                            <p>
                                                <span className="text-gray-600">Method:</span> {selectedOrder.payment?.method}
                                            </p>
                                            <p>
                                                <span className="text-gray-600">Status:</span>{' '}
                                                <Badge className={`${paymentStatusConfigs[selectedOrder.payment?.status]?.color} ml-2`}>
                                                    {paymentStatusConfigs[selectedOrder.payment?.status]?.label}
                                                </Badge>
                                            </p>
                                            {selectedOrder.payment?.paidAt && (
                                                <p>
                                                    <span className="text-gray-600">Paid At:</span> {formatDate(selectedOrder.payment.paidAt)}
                                                </p>
                                            )}
                                            {selectedOrder.payment?.razorpay?.paymentId && (
                                                <p>
                                                    <span className="text-gray-600">Payment ID:</span> {selectedOrder.payment.razorpay.paymentId}
                                                </p>
                                            )}
                                        </div>
                                    </CardContent>
                                </Card>
                            </div>

                            {/* Products */}
                            <Card>
                                <CardHeader>
                                    <CardTitle>Products</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="space-y-4">
                                        {selectedOrder.items?.map((item, index) => (
                                            <div
                                                key={index}
                                                className="flex items-center space-x-4 p-4 border rounded-lg">
                                                <div className="relative w-16 h-16 rounded-lg overflow-hidden bg-gray-100">
                                                    <Image
                                                        src={item.productSnapshot?.image || '/images/product-img.png'}
                                                        alt={item.productSnapshot?.name}
                                                        fill
                                                        className="object-cover"
                                                    />
                                                </div>
                                                <div className="flex-1">
                                                    <h4 className="font-medium">{item.productSnapshot?.name}</h4>
                                                    <p className="text-sm text-gray-600">
                                                        Variant: {item.variant?.size} • SKU: {item.variant?.sku}
                                                    </p>
                                                    <p className="text-sm text-gray-600">
                                                        Quantity: {item.quantity} • Price: {formatPrice(item.price.final)}
                                                    </p>
                                                </div>
                                                <div className="text-right">
                                                    <p className="font-medium">{formatPrice(selectedOrder.pricing.total)}</p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </CardContent>
                            </Card>

                            {/* Pricing */}
                            <Card>
                                <CardHeader>
                                    <CardTitle>Pricing Breakdown</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="space-y-2">
                                        <div className="flex justify-between">
                                            <span>Subtotal:</span>
                                            <span>{formatPrice(selectedOrder.pricing.subtotal)}</span>
                                        </div>
                                        {selectedOrder.pricing.couponDiscount > 0 && (
                                            <div className="flex justify-between text-green-600">
                                                <span>Coupon Discount:</span>
                                                <span>-{formatPrice(selectedOrder.pricing.couponDiscount)}</span>
                                            </div>
                                        )}
                                        {selectedOrder.pricing.subscriptionDiscount > 0 && (
                                            <div className="flex justify-between text-green-600">
                                                <span>Subscription Discount:</span>
                                                <span>-{formatPrice(selectedOrder.pricing.subscriptionDiscount)}</span>
                                            </div>
                                        )}
                                        {selectedOrder.pricing.shippingCharges > 0 && (
                                            <div className="flex justify-between">
                                                <span>Shipping:</span>
                                                <span>{formatPrice(selectedOrder.pricing.shippingCharges)}</span>
                                            </div>
                                        )}
                                        {selectedOrder.pricing.taxes > 0 && (
                                            <div className="flex justify-between">
                                                <span>Taxes:</span>
                                                <span>{formatPrice(selectedOrder.pricing.taxes)}</span>
                                            </div>
                                        )}
                                        <hr />
                                        <div className="flex justify-between font-bold text-lg">
                                            <span>Total:</span>
                                            <span>{formatPrice(selectedOrder.pricing.total)}</span>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>

                            {/* Shipping Address */}
                            <Card>
                                <CardHeader>
                                    <CardTitle>Shipping Address</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="space-y-2">
                                        <p className="font-medium">{selectedOrder.shippingAddress?.contactName}</p>
                                        <p>{selectedOrder.shippingAddress?.street}</p>
                                        {selectedOrder.shippingAddress?.landmark && <p>Landmark: {selectedOrder.shippingAddress.landmark}</p>}
                                        <p>
                                            {selectedOrder.shippingAddress?.city}, {selectedOrder.shippingAddress?.state}{' '}
                                            {selectedOrder.shippingAddress?.pincode}
                                        </p>
                                        <p>{selectedOrder.shippingAddress?.country}</p>
                                        <p className="text-sm text-gray-600">Phone: {selectedOrder.shippingAddress?.contactPhone}</p>
                                        {selectedOrder.shippingAddress?.deliveryInstructions && (
                                            <p className="text-sm text-gray-600">
                                                Instructions: {selectedOrder.shippingAddress.deliveryInstructions}
                                            </p>
                                        )}
                                    </div>
                                </CardContent>
                            </Card>

                            {/* Cancellation Info */}
                            {selectedOrder.cancellation && (
                                <Card>
                                    <CardHeader>
                                        <CardTitle className="text-red-600">Cancellation Details</CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        <div className="space-y-2">
                                            <p>
                                                <span className="text-gray-600">Cancelled At:</span>{' '}
                                                {formatDate(selectedOrder.cancellation.cancelledAt)}
                                            </p>
                                            <p>
                                                <span className="text-gray-600">Cancelled By:</span> {selectedOrder.cancellation.cancelledBy}
                                            </p>
                                            <p>
                                                <span className="text-gray-600">Reason:</span> {selectedOrder.cancellation.reason}
                                            </p>
                                            <p>
                                                <span className="text-gray-600">Refund Status:</span> {selectedOrder.cancellation.refundStatus}
                                            </p>
                                        </div>
                                    </CardContent>
                                </Card>
                            )}
                        </div>
                    )}
                </DialogContent>
            </Dialog>

            {/* Cancel Order Dialog */}
            <Dialog
                open={showCancelDialog}
                onOpenChange={setShowCancelDialog}>
                <DialogContent className="max-w-md">
                    <DialogHeader>
                        <DialogTitle className="text-red-600">Cancel Order</DialogTitle>
                    </DialogHeader>

                    <div className="space-y-4">
                        <div>
                            <p className="text-sm text-gray-600 mb-4">
                                Are you sure you want to cancel order <strong>#{orderToCancel?.orderNumber}</strong>? This action cannot be undone.
                            </p>
                        </div>

                        <div className="space-y-2">
                            <label
                                htmlFor="cancelReason"
                                className="block text-sm font-medium text-gray-700">
                                Cancellation Reason *
                            </label>
                            <textarea
                                id="cancelReason"
                                placeholder="Enter the reason for cancellation..."
                                value={cancelReason}
                                onChange={(e) => setCancelReason(e.target.value)}
                                rows={3}
                                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 resize-none"
                            />
                        </div>

                        <div className="flex items-center space-x-2">
                            <Switch
                                id="processRefund"
                                checked={processRefund}
                                onCheckedChange={setProcessRefund}
                            />
                            <label
                                htmlFor="processRefund"
                                className="text-sm font-medium text-gray-700">
                                Process refund automatically
                            </label>
                        </div>

                        {processRefund && (
                            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
                                <p className="text-sm text-yellow-800">
                                    <AlertCircle className="w-4 h-4 inline mr-1" />
                                    The refund will be processed automatically to the customer's original payment method.
                                </p>
                            </div>
                        )}
                    </div>

                    <DialogFooter>
                        <Button
                            variant="outline"
                            onClick={() => setShowCancelDialog(false)}
                            disabled={cancelOrderMutation.isPending}>
                            Cancel
                        </Button>
                        <Button
                            variant="destructive"
                            onClick={handleConfirmCancel}
                            disabled={cancelOrderMutation.isPending || !cancelReason.trim()}>
                            {cancelOrderMutation.isPending ? (
                                <>
                                    <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                                    Cancelling...
                                </>
                            ) : (
                                <>
                                    <Ban className="w-4 h-4 mr-2" />
                                    Cancel Order
                                </>
                            )}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    )
}

