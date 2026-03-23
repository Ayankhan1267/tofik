'use client'

import { useMemo, useState } from 'react'
import RoleGuard from '@/components/admin/RoleGuard'
import { PERMISSIONS } from '@/lib/rolePermissions'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { TrendingUp, Package, ShoppingCart, Users, DollarSign, Eye, Plus } from 'lucide-react'
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'
import { useDashboardStats } from '@/hooks/useAdminDashboard'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

const formatDate = (d) => {
    const year = d.getFullYear()
    const month = `${d.getMonth() + 1}`.padStart(2, '0')
    const day = `${d.getDate()}`.padStart(2, '0')
    return `${year}-${month}-${day}`
}

const chartConfig = {
    revenue: {
        label: 'Revenue',
        color: 'hsl(var(--chart-1))'
    },
    orders: {
        label: 'Orders',
        color: 'hsl(var(--chart-2))'
    },
    customers: {
        label: 'Customers',
        color: 'hsl(var(--chart-3))'
    }
}

export default function AdminDashboard() {
    const [filter, setFilter] = useState('30d')

    const params = useMemo(() => {
        if (['today', '7d', '30d', '60d'].includes(filter)) {
            return { filter }
        }
        if (filter === 'thisMonth') {
            const now = new Date()
            const start = new Date(now.getFullYear(), now.getMonth(), 1)
            const end = now
            return { startDate: formatDate(start), endDate: formatDate(end) }
        }
        if (filter === 'all') {
            const start = new Date(1970, 0, 1)
            const end = new Date()
            return { startDate: formatDate(start), endDate: formatDate(end) }
        }
        return { filter: '30d' }
    }, [filter])

    const { data, isLoading } = useDashboardStats(params)

    const overview = data?.overview || {
        totalRevenue: 0,
        totalOrders: 0,
        totalCustomers: 0,
        activeProducts: 0,
        growth: { revenue: 0, orders: 0, customers: 0 }
    }

    const revenueData = useMemo(() => {
        if (!data?.revenueOverTime) return []
        return data.revenueOverTime.map((d) => ({
            date: d.date,
            revenue: d.revenue,
            orders: d.orders
        }))
    }, [data])

    const categoryData = useMemo(() => {
        if (!data?.categoryDistribution) return []
        const totalCount = data.categoryDistribution.reduce((sum, c) => sum + (c.count || 0), 0) || 1
        const palette = ['#0d9488', '#14b8a6', '#2dd4bf', '#5eead4', '#99f6e4', '#0ea5e9', '#34d399']
        return data.categoryDistribution.map((c, idx) => ({
            name: c.category,
            value: Math.round(((c.count || 0) / totalCount) * 100),
            color: palette[idx % palette.length]
        }))
    }, [data])

    const recentOrders = useMemo(() => {
        if (!data?.recentOrders) return []
        return data.recentOrders.map((o) => ({
            id: o.orderNumber || o.id,
            customer: o.customer?.name || '—',
            product: o.items?.[0]?.name || '—',
            amount: o.total || 0,
            status: o.status
        }))
    }, [data])

    const topProducts = useMemo(() => {
        if (!data?.topProducts) return []
        return data.topProducts.map((p) => ({
            name: p.name,
            sales: p.totalSales,
            revenue: p.totalRevenue,
            orderCount: p.orderCount
        }))
    }, [data])

    const orderStatusData = useMemo(() => {
        const stats = data?.orderStats
        if (!stats) return []
        const order = ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled', 'refunded', "returned"]
        const labels = {
            pending: 'Pending',
            confirmed: 'Confirmed',
            processing: 'Processing',
            shipped: 'Shipped',
            delivered: 'Delivered',
            cancelled: 'Cancelled',
            refunded: 'Refunded',
            returned: "Returned"
        }
        const colors = {
            pending: 'bg-gray-100 text-gray-700',
            confirmed: 'bg-indigo-100 text-indigo-700',
            processing: 'bg-yellow-100 text-yellow-700',
            shipped: 'bg-blue-100 text-blue-700',
            delivered: 'bg-green-100 text-green-700',
            cancelled: 'bg-red-100 text-red-700',
            refunded: 'bg-purple-100 text-purple-700',
            returned: 'bg-red-100 text-red-700'
        }
        return order.map((key) => ({
            key,
            label: labels[key],
            count: stats[key]?.count || 0,
            revenue: stats[key]?.revenue || 0,
            color: colors[key]
        }))
    }, [data])

    const todayStats = useMemo(() => {
        const t = data?.todayStats || {}
        return [
            { key: 'totalOrders', label: 'Today Orders', value: t.totalOrders || 0 },
            { key: 'totalRevenue', label: 'Today Revenue', value: t.totalRevenue || 0, isCurrency: true },
            { key: 'totalPendingRevenue', label: 'Pending Revenue', value: t.totalPendingRevenue || 0, isCurrency: true },
            { key: 'totalCodOrders', label: 'COD Orders', value: t.totalCodOrders || 0 },
            { key: 'totalPrepaidOrders', label: 'Prepaid Orders', value: t.totalPrepaidOrders || 0 },
            { key: 'totalPendingPaymentFailOrders', label: 'Pending/Failed', value: t.totalPendingPaymentFailOrders || 0 },
            { key: 'totalProcessingOrders', label: 'Processing', value: t.totalProcessingOrders || 0 },
            { key: 'totalShipped', label: 'Shipped', value: t.totalShipped || 0 },
            { key: 'totalDelivered', label: 'Delivered', value: t.totalDelivered || 0 },
            { key: 'totalCancelled', label: 'Cancelled', value: t.totalCancelled || 0 },
            { key: 'totalRefunded', label: 'Refunded', value: t.totalRefunded || 0 },
            { key: 'totalReturned', label: 'Returned', value: t.totalReturned || 0 }
        ]
    }, [data])

    const consultancyStats = useMemo(() => {
        const c = data?.consultationOverview || {}
        const today = c.today || {}
        const range = c.range || {}
        
        return [
            { key: 'todayCreated', label: 'Today Created', value: today.created || 0 },
            { key: 'accepted', label: 'In Progress', value: range.accepted || 0 },
            { key: 'completed', label: 'Completed', value: range.completed || 0 },
            { key: 'cancelled', label: 'Cancelled', value: range.cancelled || 0 },
            { key: 'pending', label: 'Pending', value: range.pending || 0 },
            { key: 'total', label: 'Total Consultancies', value: range.total || 0 }
        ]
    }, [data])

    const revenueBreakdown = useMemo(() => {
        const o = data?.overview || {}
        return {
            cod: {
                processing: o.codProcessingRevenue || 0,
                delivered: o.totalCodRevenue || 0,
                cancelledRtp: o.codCancelledRtpRevenue || 0
            },
            prepaid: {
                processing: o.prepaidProcessingRevenue || 0,
                delivered: o.totalPrepaidRevenue || 0,
                cancelledRtp: o.prepaidCancelledRtpRevenue || 0
            },
            orders: {
                total: o.totalOrders || 0,
                cod: o.totalCodOrders || 0,
                prepaid: o.totalPrepaidOrders || 0
            }
        }
    }, [data])

    if (isLoading) {
        return (
            <div className="min-h-[50vh] grid place-items-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-teal-600" />
            </div>
        )
    }

    return (
        <RoleGuard requiredPermissions={[PERMISSIONS.DASHBOARD_READ]}>
            <div className="space-y-8">
            {/* Header */}
            <div className="flex items-center justify-between gap-4 flex-wrap">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
                    <p className="text-gray-600 mt-2">Welcome back! Here's what's happening with your store.</p>
                </div>
                <div className="flex items-center gap-3">
                    <Select
                        value={filter}
                        onValueChange={setFilter}>
                        <SelectTrigger className="w-40">
                            <SelectValue placeholder="Select filter" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="today">Today</SelectItem>
                            <SelectItem value="7d">Last 7 days</SelectItem>
                            <SelectItem value="30d">Last 30 days</SelectItem>
                            <SelectItem value="60d">Last 60 days</SelectItem>
                            <SelectItem value="thisMonth">This month</SelectItem>
                            <SelectItem value="all">All time</SelectItem>
                        </SelectContent>
                    </Select>
                    <Button className="">
                        <Plus className="w-4 h-4 mr-2" />
                        Quick Actions
                    </Button>
                </div>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium text-gray-600">Total Revenue</CardTitle>
                        <DollarSign className="h-4 w-4 text-teal-600" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-gray-900">₹{overview.totalRevenue?.toLocaleString?.() || overview.totalRevenue}</div>
                        <div className="flex items-center text-sm mt-1">
                            <TrendingUp className="h-3 w-3 text-green-500 mr-1" />
                            <span className="text-green-500">{overview.growth?.revenue ? `${overview.growth.revenue.toFixed(1)}%` : '0%'}</span>
                            <span className="text-gray-500 ml-1">from last month</span>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium text-gray-600">Total Orders</CardTitle>
                        <ShoppingCart className="h-4 w-4 text-teal-600" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-gray-900">{overview.totalOrders?.toLocaleString?.() || overview.totalOrders}</div>
                        <div className="flex items-center text-sm mt-1">
                            <TrendingUp className="h-3 w-3 text-green-500 mr-1" />
                            <span className="text-green-500">{overview.growth?.orders ? `${overview.growth.orders.toFixed(1)}%` : '0%'}</span>
                            <span className="text-gray-500 ml-1">from last month</span>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium text-gray-600">Active Products</CardTitle>
                        <Package className="h-4 w-4 text-teal-600" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-gray-900">
                            {overview.activeProducts?.toLocaleString?.() || overview.activeProducts}
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium text-gray-600">Total Customers</CardTitle>
                        <Users className="h-4 w-4 text-teal-600" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-gray-900">
                            {overview.totalCustomers?.toLocaleString?.() || overview.totalCustomers}
                        </div>
                        <div className="flex items-center text-sm mt-1">
                            <TrendingUp className="h-3 w-3 text-green-500 mr-1" />
                            <span className="text-green-500">{overview.growth?.customers ? `${overview.growth.customers.toFixed(1)}%` : '0%'}</span>
                            <span className="text-gray-500 ml-1">from last month</span>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Revenue Breakdown */}
            <div className="grid grid-cols-1 gap-6">
                <Card>
                    <CardHeader>
                        <CardTitle className="text-lg font-semibold text-gray-900">Revenue Breakdown</CardTitle>
                        <CardDescription>COD vs Prepaid metrics and order split</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="p-4 bg-gray-50 rounded-lg">
                                <p className="text-sm font-medium text-gray-700 mb-3">Cash on Delivery</p>
                                <div className="space-y-2 text-sm">
                                    <div className="flex items-center justify-between">
                                        <span className="text-gray-600">Processing</span>
                                        <span className="font-semibold">
                                            ₹{revenueBreakdown.cod.processing?.toLocaleString?.() || revenueBreakdown.cod.processing}
                                        </span>
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <span className="text-gray-600">Delivered</span>
                                        <span className="font-semibold">
                                            ₹{revenueBreakdown.cod.delivered?.toLocaleString?.() || revenueBreakdown.cod.delivered}
                                        </span>
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <span className="text-gray-600">Cancelled/RTP</span>
                                        <span className="font-semibold">
                                            ₹{revenueBreakdown.cod.cancelledRtp?.toLocaleString?.() || revenueBreakdown.cod.cancelledRtp}
                                        </span>
                                    </div>
                                </div>
                            </div>
                            <div className="p-4 bg-gray-50 rounded-lg">
                                <p className="text-sm font-medium text-gray-700 mb-3">Prepaid</p>
                                <div className="space-y-2 text-sm">
                                    <div className="flex items-center justify-between">
                                        <span className="text-gray-600">Processing</span>
                                        <span className="font-semibold">
                                            ₹{revenueBreakdown.prepaid.processing?.toLocaleString?.() || revenueBreakdown.prepaid.processing}
                                        </span>
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <span className="text-gray-600">Delivered</span>
                                        <span className="font-semibold">
                                            ₹{revenueBreakdown.prepaid.delivered?.toLocaleString?.() || revenueBreakdown.prepaid.delivered}
                                        </span>
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <span className="text-gray-600">Cancelled/RTP</span>
                                        <span className="font-semibold">
                                            ₹{revenueBreakdown.prepaid.cancelledRtp?.toLocaleString?.() || revenueBreakdown.prepaid.cancelledRtp}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div className="p-3 bg-gray-50 rounded-lg flex items-center justify-between text-sm">
                                <span className="text-gray-600">Total Orders</span>
                                <span className="font-semibold">
                                    {revenueBreakdown.orders.total?.toLocaleString?.() || revenueBreakdown.orders.total}
                                </span>
                            </div>
                            <div className="p-3 bg-gray-50 rounded-lg flex items-center justify-between text-sm">
                                <span className="text-gray-600">COD Orders</span>
                                <span className="font-semibold">
                                    {revenueBreakdown.orders.cod?.toLocaleString?.() || revenueBreakdown.orders.cod}
                                </span>
                            </div>
                            <div className="p-3 bg-gray-50 rounded-lg flex items-center justify-between text-sm">
                                <span className="text-gray-600">Prepaid Orders</span>
                                <span className="font-semibold">
                                    {revenueBreakdown.orders.prepaid?.toLocaleString?.() || revenueBreakdown.orders.prepaid}
                                </span>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Today's Snapshot */}
            <h2 className="text-sm font-semibold text-gray-800">Today's Orders</h2>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
                {todayStats.map((s) => (
                    <Card key={s.key}>
                        <CardHeader className="py-2">
                            <CardTitle className="text-[11px] font-medium text-gray-500">{s.label}</CardTitle>
                        </CardHeader>
                        <CardContent className="py-2">
                            <div className="text-base font-semibold text-gray-900">
                                {s.isCurrency ? `₹${s.value?.toLocaleString?.() || s.value}` : s.value?.toLocaleString?.() || s.value}
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>

            {/* Order Status Breakdown */}
            <div className="grid grid-cols-1 gap-6">
                <Card>
                    <CardHeader>
                        <CardTitle className="text-lg font-semibold text-gray-900">Order Status</CardTitle>
                        <CardDescription>Orders and revenue by status</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {orderStatusData.map((s) => (
                                <div
                                    key={s.key}
                                    className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                                    <div className="flex items-center gap-3">
                                        <Badge
                                            className={s.color}
                                            variant="secondary">
                                            {s.label}
                                        </Badge>
                                        <span className="text-sm text-gray-600">{s.count} orders</span>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-sm text-gray-500">Revenue</p>
                                        <p className="font-semibold text-gray-900">₹{s.revenue?.toLocaleString?.() || s.revenue}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Consultancy Overview */}
            <h2 className="text-sm font-semibold text-gray-800">Consultancy Overview</h2>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
                {consultancyStats.map((s) => (
                    <Card key={s.key}>
                        <CardHeader className="py-2">
                            <CardTitle className="text-[11px] font-medium text-gray-500">{s.label}</CardTitle>
                        </CardHeader>
                        <CardContent className="py-2">
                            <div className="text-base font-semibold text-gray-900">
                                {s.value?.toLocaleString?.() || s.value}
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>

            {/* Revenue Over Time + Category Distribution */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card>
                    <CardHeader>
                        <CardTitle className="text-lg font-semibold text-gray-900">Revenue Over Time</CardTitle>
                        <CardDescription>Daily revenue and order counts</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <ChartContainer
                            config={chartConfig}
                            className="h-[300px]">
                            <ResponsiveContainer
                                width="100%"
                                height="100%">
                                <LineChart data={revenueData}>
                                    <CartesianGrid
                                        strokeDasharray="3 3"
                                        stroke="#f0f0f0"
                                    />
                                    <XAxis
                                        dataKey="date"
                                        stroke="#666"
                                    />
                                    <YAxis stroke="#666" />
                                    <ChartTooltip content={<ChartTooltipContent />} />
                                    <Line
                                        type="monotone"
                                        dataKey="revenue"
                                        stroke="#0d9488"
                                        strokeWidth={3}
                                        dot={{ fill: '#0d9488', strokeWidth: 2, r: 4 }}
                                    />
                                </LineChart>
                            </ResponsiveContainer>
                        </ChartContainer>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle className="text-lg font-semibold text-gray-900">Category Distribution</CardTitle>
                        <CardDescription>Share of sales by category</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="h-[300px] flex items-center justify-center">
                            <ResponsiveContainer
                                width="100%"
                                height="100%">
                                <PieChart>
                                    <Pie
                                        data={categoryData}
                                        cx="50%"
                                        cy="50%"
                                        innerRadius={60}
                                        outerRadius={100}
                                        paddingAngle={5}
                                        dataKey="value">
                                        {categoryData.map((entry, index) => (
                                            <Cell
                                                key={`cell-${index}`}
                                                fill={entry.color}
                                            />
                                        ))}
                                    </Pie>
                                    <ChartTooltip
                                        content={({ active, payload }) => {
                                            if (active && payload && payload.length) {
                                                return (
                                                    <div className="bg-white p-3 border rounded-lg shadow-lg">
                                                        <p className="font-medium">{payload[0].payload.name}</p>
                                                        <p className="text-sm text-gray-600">{payload[0].value}% of sales</p>
                                                    </div>
                                                )
                                            }
                                            return null
                                        }}
                                    />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>
                        <div className="grid grid-cols-2 gap-2 mt-4">
                            {categoryData.map((category) => (
                                <div
                                    key={category.name}
                                    className="flex items-center gap-2">
                                    <div
                                        className="w-3 h-3 rounded-full"
                                        style={{ backgroundColor: category.color }}
                                    />
                                    <span className="text-sm text-gray-600">{category.name}</span>
                                    <span className="text-sm font-medium ml-auto">{category.value}%</span>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Top Products */}
            <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                    <div>
                        <CardTitle className="text-lg font-semibold text-gray-900">Top Products</CardTitle>
                        <CardDescription>Best performing products</CardDescription>
                    </div>
                    <Button
                        variant="outline"
                        size="sm">
                        <Eye className="w-4 h-4 mr-2" />
                        View All
                    </Button>
                </CardHeader>
                <CardContent>
                    <div className="space-y-4">
                        {topProducts.map((product, index) => (
                            <div
                                key={product.name}
                                className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                                <div className="flex items-center gap-3">
                                    <div className="w-8 h-8 bg-teal-100 rounded-full flex items-center justify-center">
                                        <span className="text-sm font-semibold text-teal-700">#{index + 1}</span>
                                    </div>
                                    <div>
                                        <p className="font-medium text-gray-900">{product.name}</p>
                                        <p className="text-sm text-gray-600">{product.sales} sales</p>
                                    </div>
                                </div>
                                <div className="text-right flex items-center gap-2">
                                    <div>
                                        <p className="font-semibold text-gray-900">₹{product.revenue?.toLocaleString?.() || product.revenue}</p>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </CardContent>
            </Card>

            {/* Recent Orders */}
            <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                    <div>
                        <CardTitle className="text-lg font-semibold text-gray-900">Recent Orders</CardTitle>
                        <CardDescription>Latest customer orders</CardDescription>
                    </div>
                    <Button
                        variant="outline"
                        size="sm">
                        <Eye className="w-4 h-4 mr-2" />
                        View All
                    </Button>
                </CardHeader>
                <CardContent>
                    <div className="space-y-4">
                        {recentOrders.map((order) => (
                            <div
                                key={order.id}
                                className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                                <div className="flex-1">
                                    <div className="flex items-center gap-3">
                                        <span className="font-medium text-gray-900">{order.id}</span>
                                        <Badge
                                            variant={order.status === 'delivered' ? 'default' : 'secondary'}
                                            className={
                                                order.status === 'delivered'
                                                    ? 'bg-green-100 text-green-700'
                                                    : order.status === 'shipped'
                                                        ? 'bg-blue-100 text-blue-700'
                                                        : order.status === 'processing'
                                                            ? 'bg-yellow-100 text-yellow-700'
                                                            : 'bg-gray-100 text-gray-700'
                                            }>
                                            {order.status}
                                        </Badge>
                                    </div>
                                    <p className="text-sm text-gray-600 mt-1">{order.customer}</p>
                                    <p className="text-xs text-gray-500">{order.product}</p>
                                </div>
                                <div className="text-right">
                                    <p className="font-semibold text-gray-900">₹{order.amount}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </CardContent>
            </Card>
            </div>
        </RoleGuard>
    )
}
