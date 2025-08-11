'use client'

import { useMemo } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { TrendingUp, Package, ShoppingCart, Users, DollarSign, Eye, Plus } from 'lucide-react'
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'
import { useDashboardStats } from '@/hooks/useAdminDashboard'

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
    const { data, isLoading } = useDashboardStats({ filter: '30d' })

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

    if (isLoading) {
        return (
            <div className="min-h-[50vh] grid place-items-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-teal-600" />
            </div>
        )
    }

    return (
        <div className="space-y-8">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
                    <p className="text-gray-600 mt-2">Welcome back! Here's what's happening with your store.</p>
                </div>
                <Button className="">
                    <Plus className="w-4 h-4 mr-2" />
                    Quick Actions
                </Button>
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

            {/* Charts Section */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Revenue Chart */}
                <Card>
                    <CardHeader>
                        <CardTitle className="text-lg font-semibold text-gray-900">Revenue Overview</CardTitle>
                        <CardDescription>Monthly revenue and order trends</CardDescription>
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

                {/* Category Distribution */}
                <Card>
                    <CardHeader>
                        <CardTitle className="text-lg font-semibold text-gray-900">Sales by Category</CardTitle>
                        <CardDescription>Product category performance</CardDescription>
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

            {/* Bottom Section */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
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

                {/* Top Products */}
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between">
                        <div>
                            <CardTitle className="text-lg font-semibold text-gray-900">Top Products</CardTitle>
                            <CardDescription>Best performing products this month</CardDescription>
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
            </div>
        </div>
    )
}
