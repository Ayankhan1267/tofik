'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { TrendingUp, TrendingDown, Package, ShoppingCart, Users, DollarSign, Eye, Plus } from 'lucide-react'
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell } from 'recharts'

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

// Mock data
const revenueData = [
    { month: 'Jan', revenue: 45000, orders: 120 },
    { month: 'Feb', revenue: 52000, orders: 145 },
    { month: 'Mar', revenue: 48000, orders: 135 },
    { month: 'Apr', revenue: 61000, orders: 180 },
    { month: 'May', revenue: 55000, orders: 160 },
    { month: 'Jun', revenue: 67000, orders: 195 }
]

const categoryData = [
    { name: 'Face Oil', value: 35, color: '#0d9488' },
    { name: 'Serum', value: 25, color: '#14b8a6' },
    { name: 'Cleanser', value: 20, color: '#2dd4bf' },
    { name: 'Moisturizer', value: 15, color: '#5eead4' },
    { name: 'Others', value: 5, color: '#99f6e4' }
]

const recentOrders = [
    { id: '#12456', customer: 'Priya Sharma', product: 'Pure Radiance Oil', amount: 399, status: 'delivered' },
    { id: '#12457', customer: 'Rahul Kumar', product: 'Hydrating Serum', amount: 599, status: 'processing' },
    { id: '#12458', customer: 'Anita Singh', product: 'Gentle Cleanser', amount: 299, status: 'shipped' },
    { id: '#12459', customer: 'Vikram Patel', product: 'Night Cream', amount: 899, status: 'pending' }
]

const topProducts = [
    { name: 'Pure Radiance Oil', sales: 124, revenue: 49560, trend: 'up' },
    { name: 'Hydrating Serum', sales: 98, revenue: 58702, trend: 'up' },
    { name: 'Gentle Cleanser', sales: 87, revenue: 26013, trend: 'down' },
    { name: 'Night Cream', sales: 76, revenue: 68324, trend: 'up' }
]

export default function AdminDashboard() {
    return (
        <div className="space-y-8">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
                    <p className="text-gray-600 mt-2">Welcome back! Here's what's happening with your store.</p>
                </div>
                <Button className="bg-teal-600 hover:bg-teal-700">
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
                        <div className="text-2xl font-bold text-gray-900">₹3,28,000</div>
                        <div className="flex items-center text-sm mt-1">
                            <TrendingUp className="h-3 w-3 text-green-500 mr-1" />
                            <span className="text-green-500">+12.5%</span>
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
                        <div className="text-2xl font-bold text-gray-900">1,235</div>
                        <div className="flex items-center text-sm mt-1">
                            <TrendingUp className="h-3 w-3 text-green-500 mr-1" />
                            <span className="text-green-500">+8.2%</span>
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
                        <div className="text-2xl font-bold text-gray-900">156</div>
                        <div className="flex items-center text-sm mt-1">
                            <TrendingUp className="h-3 w-3 text-green-500 mr-1" />
                            <span className="text-green-500">+3 new</span>
                            <span className="text-gray-500 ml-1">this week</span>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium text-gray-600">Total Customers</CardTitle>
                        <Users className="h-4 w-4 text-teal-600" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-gray-900">2,847</div>
                        <div className="flex items-center text-sm mt-1">
                            <TrendingUp className="h-3 w-3 text-green-500 mr-1" />
                            <span className="text-green-500">+15.3%</span>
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
                                        dataKey="month"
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
                                            <p className="font-semibold text-gray-900">₹{product.revenue.toLocaleString()}</p>
                                        </div>
                                        {product.trend === 'up' ? (
                                            <TrendingUp className="h-4 w-4 text-green-500" />
                                        ) : (
                                            <TrendingDown className="h-4 w-4 text-red-500" />
                                        )}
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


