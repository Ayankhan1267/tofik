'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { 
    Table, 
    TableBody, 
    TableCell, 
    TableHead, 
    TableHeader, 
    TableRow 
} from '@/components/ui/table'
import { useStockSummary } from '@/hooks/useLowStock'
import { 
    Package, 
    TrendingDown,
    TrendingUp,
    AlertTriangle,
    ArrowLeft,
    Download,
    BarChart3
} from 'lucide-react'
import Link from 'next/link'
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts'

export default function StockSummaryPage() {
    const [threshold, setThreshold] = useState(10)
    
    const { data, isLoading, error } = useStockSummary({ threshold })
    
    const summary = data?.summary || []

    const chartData = summary.map((item, index) => ({
        ...item,
        color: ['#0d9488', '#14b8a6', '#2dd4bf', '#5eead4', '#99f6e4', '#0ea5e9', '#34d399'][index % 7]
    }))

    const totalStats = summary.reduce((acc, item) => ({
        totalProducts: acc.totalProducts + item.totalProducts,
        totalVariants: acc.totalVariants + item.totalVariants,
        lowStockVariants: acc.lowStockVariants + item.lowStockVariants,
        outOfStockVariants: acc.outOfStockVariants + item.outOfStockVariants,
        totalStock: acc.totalStock + item.totalStock
    }), {
        totalProducts: 0,
        totalVariants: 0,
        lowStockVariants: 0,
        outOfStockVariants: 0,
        totalStock: 0
    })

    const getHealthColor = (percentage) => {
        if (percentage >= 20) return 'text-red-600'
        if (percentage >= 10) return 'text-orange-600'
        if (percentage >= 5) return 'text-yellow-600'
        return 'text-green-600'
    }

    const getHealthBadgeColor = (percentage) => {
        if (percentage >= 20) return 'bg-red-100 text-red-700'
        if (percentage >= 10) return 'bg-orange-100 text-orange-700'
        if (percentage >= 5) return 'bg-yellow-100 text-yellow-700'
        return 'bg-green-100 text-green-700'
    }

    const getHealthStatus = (percentage) => {
        if (percentage >= 20) return 'Critical'
        if (percentage >= 10) return 'Warning'
        if (percentage >= 5) return 'Fair'
        return 'Good'
    }

    if (isLoading) {
        return (
            <div className="min-h-[50vh] grid place-items-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-teal-600" />
            </div>
        )
    }

    if (error) {
        return (
            <div className="min-h-[50vh] grid place-items-center">
                <div className="text-center">
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">Error Loading Stock Summary</h3>
                    <p className="text-gray-600">{error.message}</p>
                </div>
            </div>
        )
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between gap-4 flex-wrap">
                <div className="flex items-center gap-4">
                    <Button 
                        variant="ghost" 
                        size="sm" 
                        asChild>
                        <Link 
                            href="/admin/inventory/low-stock" 
                            className="flex items-center gap-2">
                            <ArrowLeft className="w-4 h-4" />
                            Back to Alerts
                        </Link>
                    </Button>
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900">Stock Summary</h1>
                        <p className="text-gray-600 mt-2">Inventory overview by category</p>
                    </div>
                </div>
                <div className="flex gap-2">
                    <Button variant="outline" size="sm">
                        <Download className="w-4 h-4 mr-2" />
                        Export Report
                    </Button>
                </div>
            </div>

            {/* Threshold Setting */}
            <Card>
                <CardHeader>
                    <CardTitle className="text-lg font-semibold">Stock Threshold</CardTitle>
                    <CardDescription>Adjust the threshold for low stock calculations</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="flex items-center gap-4">
                        <div className="flex items-center gap-2">
                            <label htmlFor="threshold" className="text-sm font-medium">Threshold:</label>
                            <Input
                                id="threshold"
                                type="number"
                                min="1"
                                max="100"
                                value={threshold}
                                onChange={(e) => setThreshold(parseInt(e.target.value) || 10)}
                                className="w-20"
                            />
                            <span className="text-sm text-gray-600">units</span>
                        </div>
                        <p className="text-sm text-gray-600">
                            Products with stock at or below this level are considered low stock
                        </p>
                    </div>
                </CardContent>
            </Card>

            {/* Overall Stats */}
            <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium text-gray-600">Total Products</CardTitle>
                        <Package className="h-4 w-4 text-teal-600" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-gray-900">{totalStats.totalProducts}</div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium text-gray-600">Total Variants</CardTitle>
                        <Package className="h-4 w-4 text-teal-600" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-gray-900">{totalStats.totalVariants}</div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium text-gray-600">Low Stock</CardTitle>
                        <AlertTriangle className="h-4 w-4 text-orange-600" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-orange-600">{totalStats.lowStockVariants}</div>
                        <div className="text-sm text-gray-600">
                            {totalStats.totalVariants > 0 ? ((totalStats.lowStockVariants / totalStats.totalVariants) * 100).toFixed(1) : 0}%
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium text-gray-600">Out of Stock</CardTitle>
                        <TrendingDown className="h-4 w-4 text-red-600" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-red-600">{totalStats.outOfStockVariants}</div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium text-gray-600">Total Stock</CardTitle>
                        <TrendingUp className="h-4 w-4 text-teal-600" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-gray-900">{totalStats.totalStock?.toLocaleString()}</div>
                    </CardContent>
                </Card>
            </div>

            {/* Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Category Distribution Pie Chart */}
                <Card>
                    <CardHeader>
                        <CardTitle className="text-lg font-semibold">Category Distribution</CardTitle>
                        <CardDescription>Products by category</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="h-64">
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={chartData}
                                        cx="50%"
                                        cy="50%"
                                        innerRadius={60}
                                        outerRadius={100}
                                        paddingAngle={5}
                                        dataKey="totalProducts">
                                        {chartData.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={entry.color} />
                                        ))}
                                    </Pie>
                                    <Tooltip 
                                        content={({ active, payload }) => {
                                            if (active && payload && payload.length) {
                                                const data = payload[0].payload
                                                return (
                                                    <div className="bg-white p-3 border rounded-lg shadow-lg">
                                                        <p className="font-medium capitalize">{data.category}</p>
                                                        <p className="text-sm text-gray-600">{data.totalProducts} products</p>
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
                            {chartData.map((item) => (
                                <div key={item.category} className="flex items-center gap-2">
                                    <div 
                                        className="w-3 h-3 rounded-full" 
                                        style={{ backgroundColor: item.color }}
                                    />
                                    <span className="text-sm text-gray-600 capitalize">{item.category}</span>
                                    <span className="text-sm font-medium ml-auto">{item.totalProducts}</span>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>

                {/* Low Stock by Category Bar Chart */}
                <Card>
                    <CardHeader>
                        <CardTitle className="text-lg font-semibold">Low Stock by Category</CardTitle>
                        <CardDescription>Variants needing attention</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="h-64">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={chartData}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                                    <XAxis 
                                        dataKey="category" 
                                        stroke="#666"
                                        tick={{ fontSize: 12 }}
                                        tickFormatter={(value) => value.charAt(0).toUpperCase() + value.slice(1)}
                                    />
                                    <YAxis stroke="#666" />
                                    <Tooltip 
                                        content={({ active, payload, label }) => {
                                            if (active && payload && payload.length) {
                                                return (
                                                    <div className="bg-white p-3 border rounded-lg shadow-lg">
                                                        <p className="font-medium capitalize">{label}</p>
                                                        <p className="text-sm text-orange-600">
                                                            {payload[0].value} low stock variants
                                                        </p>
                                                    </div>
                                                )
                                            }
                                            return null
                                        }}
                                    />
                                    <Bar dataKey="lowStockVariants" fill="#f97316" radius={[4, 4, 0, 0]} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Category Summary Table */}
            <Card>
                <CardHeader>
                    <CardTitle className="text-lg font-semibold">Category Summary</CardTitle>
                    <CardDescription>Detailed inventory breakdown by category</CardDescription>
                </CardHeader>
                <CardContent>
                    {summary.length === 0 ? (
                        <div className="text-center py-12">
                            <div className="mx-auto w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                                <BarChart3 className="w-8 h-8 text-gray-400" />
                            </div>
                            <h3 className="text-lg font-semibold text-gray-900 mb-2">No Data Available</h3>
                            <p className="text-gray-600">No inventory data found for the current threshold</p>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Category</TableHead>
                                        <TableHead>Products</TableHead>
                                        <TableHead>Total Variants</TableHead>
                                        <TableHead>Low Stock</TableHead>
                                        <TableHead>Out of Stock</TableHead>
                                        <TableHead>Total Stock</TableHead>
                                        <TableHead>Avg Stock</TableHead>
                                        <TableHead>Health Status</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {summary.map((category) => (
                                        <TableRow key={category.category}>
                                            <TableCell>
                                                <span className="font-medium capitalize">{category.category}</span>
                                            </TableCell>
                                            <TableCell>
                                                {category.totalProducts}
                                            </TableCell>
                                            <TableCell>
                                                {category.totalVariants}
                                            </TableCell>
                                            <TableCell>
                                                <div className="flex items-center gap-2">
                                                    <span className={`font-medium ${getHealthColor(category.lowStockPercentage)}`}>
                                                        {category.lowStockVariants}
                                                    </span>
                                                    <Badge 
                                                        variant="secondary"
                                                        className="text-xs">
                                                        {category.lowStockPercentage}%
                                                    </Badge>
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                <span className="text-red-600 font-medium">
                                                    {category.outOfStockVariants}
                                                </span>
                                            </TableCell>
                                            <TableCell>
                                                <span className="font-medium">
                                                    {category.totalStock?.toLocaleString()}
                                                </span>
                                            </TableCell>
                                            <TableCell>
                                                {category.averageStock}
                                            </TableCell>
                                            <TableCell>
                                                <Badge 
                                                    className={getHealthBadgeColor(category.lowStockPercentage)}
                                                    variant="secondary">
                                                    {getHealthStatus(category.lowStockPercentage)}
                                                </Badge>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    )
}