'use client'
import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import {
    CheckCircle,
    XCircle,
    Clock,
    Shield,
    Activity,
    Globe,
    BarChart3,
    TrendingUp,
    Package,
    Settings,
    Ticket,
    ShoppingCart,
    ClipboardList
} from 'lucide-react'
import config from '@/config'

const ApiDocsPage = () => {
    const [serviceStatus, setServiceStatus] = useState({})
    const [loading, setLoading] = useState(true)
    const [currentDate, setCurrentDate] = useState('')

    const services = [
        {
            id: 'health',
            name: 'System Health',
            icon: Activity,
            color: 'from-emerald-400 to-emerald-600',
            healthEndpoint: '/health',
            description: 'Core system monitoring and performance tracking',
            endpoints: ['Service Self-Check', 'General Health Status']
        },
        {
            id: 'auth',
            name: 'User Authentication',
            icon: Shield,
            color: 'from-teal-400 to-cyan-600',
            healthEndpoint: '/auth/self',
            description: 'User login, OTP verification and profile management',
            endpoints: [
                'Auth Service Health',
                'Send OTP (Login)',
                'Verify OTP (Login)',
                'Get Current User Profile',
                'Update Profile',
                'Add Address',
                'Update Address',
                'Delete Address',
                'User Logout'
            ]
        },
        {
            id: 'product',
            name: 'Product Catalog',
            icon: Package,
            color: 'from-violet-400 to-purple-600',
            healthEndpoint: '/products/health',
            description: 'Public product browsing and search functionality',
            endpoints: ['Get All Products', 'Search Products', 'Get Products by Category', 'Get Product by Slug', 'Get Product by ID']
        },
        {
            id: 'admin-products',
            name: 'Admin Products',
            icon: Settings,
            color: 'from-orange-400 to-red-600',
            healthEndpoint: '/admin/products/health',
            description: 'Administrative product and inventory management',
            endpoints: [
                'Create Product',
                'Get All Products (Admin)',
                'Update Product',
                'Delete Product',
                'Update Product Status',
                'Update Product Stock',
                'Bulk Update Products',
                'Get Product Analytics'
            ]
        },
        {
            id: 'orders',
            name: 'Order Management',
            icon: ShoppingCart,
            color: 'from-blue-400 to-indigo-600',
            healthEndpoint: '/orders/health',
            description: 'User order creation, tracking and subscription management',
            endpoints: [
                'Order Service Health',
                'Create Order',
                'Verify Payment',
                'Get User Orders',
                'Get Order by ID',
                'Cancel Order',
                'Get User Subscriptions',
                'Pause Subscription',
                'Resume Subscription'
            ]
        },
        {
            id: 'admin-orders',
            name: 'Admin Orders',
            icon: ClipboardList,
            color: 'from-slate-400 to-gray-600',
            healthEndpoint: '/admin/orders/health',
            description: 'Administrative order processing and subscription management',
            endpoints: [
                'Admin Order Health',
                'Get All Orders',
                'Get Order by ID (Admin)',
                'Update Order Status',
                'Update Shipping Details',
                'Cancel Order (Admin)',
                'Process Refund',
                'Bulk Update Orders',
                'Get Order Analytics',
                'Get All Subscriptions',
                'Get Due Subscriptions',
                'Create Subscription Delivery'
            ]
        },
        {
            id: 'coupons',
            name: 'Coupon Management',
            icon: Ticket,
            color: 'from-pink-400 to-rose-600',
            healthEndpoint: '/coupons/health',
            description: 'Public coupon validation and application services',
            endpoints: ['Coupon Service Health', 'Apply Coupon', 'Validate Coupon']
        },
        {
            id: 'admin-coupons',
            name: 'Admin Coupons',
            icon: Ticket,
            color: 'from-indigo-400 to-blue-600',
            healthEndpoint: '/admin/coupons/health',
            description: 'Administrative coupon creation and management',
            endpoints: [
                'Admin Coupon Health',
                'Create Coupon',
                'Get All Coupons',
                'Get Coupon by ID',
                'Update Coupon',
                'Delete Coupon',
                'Bulk Update Coupons',
                'Get Coupon Analytics'
            ]
        }
    ]

    const checkServiceHealth = async (service) => {
        try {
            const response = await fetch(`${config.apiUrl}/v1${service.healthEndpoint}`, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json'
                }
            })

            if (response.ok) {
                const data = await response.json()
                return { status: 'online', data, responseTime: Date.now() }
            } else {
                return { status: 'offline', error: response.statusText }
            }
        } catch (error) {
            return { status: 'offline', error: error.message }
        }
    }

    useEffect(() => {
        // Set the current date on client-side only to avoid hydration mismatch
        setCurrentDate(new Date().toLocaleString())

        const checkAllServices = async () => {
            const statuses = {}

            for (const service of services) {
                const result = await checkServiceHealth(service)
                statuses[service.id] = result
            }

            setServiceStatus(statuses)
            setLoading(false)
        }

        checkAllServices()

        const interval = setInterval(checkAllServices, 30000)

        return () => clearInterval(interval)
    }, [])

    const getTotalEndpoints = () => {
        return services.reduce((total, service) => total + service.endpoints.length, 0)
    }

    const getOverallStatus = () => {
        if (loading) return 'checking'

        const statuses = Object.values(serviceStatus)
        const onlineServices = statuses.filter((s) => s.status === 'online').length
        const totalServices = statuses.length

        if (onlineServices === totalServices) return 'all-operational'
        if (onlineServices > totalServices / 2) return 'partial-outage'
        return 'major-outage'
    }

    const getStatusMessage = () => {
        const overall = getOverallStatus()
        switch (overall) {
            case 'checking':
                return 'Checking system status...'
            case 'all-operational':
                return 'All systems operational'
            case 'partial-outage':
                return 'Some services experiencing issues'
            case 'major-outage':
                return 'Multiple services down'
            default:
                return 'System status unknown'
        }
    }

    const getStatusColor = () => {
        const overall = getOverallStatus()
        switch (overall) {
            case 'checking':
                return 'text-yellow-600 bg-yellow-50'
            case 'all-operational':
                return 'text-[#95F6E3] bg-[#95F6E3]/10'
            case 'partial-outage':
                return 'text-orange-600 bg-orange-50'
            case 'major-outage':
                return 'text-red-600 bg-red-50'
            default:
                return 'text-gray-600 bg-gray-50'
        }
    }

    const StatusIndicator = ({ status, compact = false }) => {
        if (loading) {
            return (
                <motion.div
                    animate={{ scale: [1, 1.1, 1] }}
                    transition={{ duration: 2, repeat: Infinity }}
                    className={`flex items-center ${compact ? 'text-sm' : ''}`}>
                    <div className="w-3 h-3 bg-yellow-400 rounded-full mr-2 animate-pulse"></div>
                    <span className="font-medium text-gray-600">Checking...</span>
                </motion.div>
            )
        }

        if (status === 'online') {
            return (
                <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className={`flex items-center ${compact ? 'text-sm' : ''}`}>
                    <div className="w-3 h-3 bg-[#95F6E3] rounded-full mr-2"></div>
                    <span className="font-medium text-[#95F6E3]">Operational</span>
                </motion.div>
            )
        }

        return (
            <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className={`flex items-center ${compact ? 'text-sm' : ''}`}>
                <div className="w-3 h-3 bg-red-500 rounded-full mr-2"></div>
                <span className="font-medium text-red-700">Offline</span>
            </motion.div>
        )
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-white via-[#95F6E3]/5 to-[#95F6E3]/10">
            {/* Header */}
            <div className="relative">
                <div className="max-w-7xl mx-auto px-6 py-16">
                    <motion.div
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="text-center">
                        {/* Logo Section */}
                        <div className="flex justify-center items-center mb-8">
                            <div className="flex items-center space-x-4">
                                <div className="p-6 bg-[#95F6E3]/20 rounded-full backdrop-blur-sm border border-[#95F6E3]/30">
                                    <BarChart3 className="w-16 h-16 text-gray-900" />
                                </div>
                                <div className="text-left">
                                    <div className="flex items-center space-x-3">
                                        <div className="text-4xl font-bold text-gray-900">Rabt</div>
                                        <div className="text-[#95F6E3] font-medium text-3xl">| Naturals</div>
                                    </div>
                                    <div className="text-sm text-gray-500 mt-1">API Services Report | EasyTechInnovate ❤️</div>
                                </div>
                            </div>
                        </div>

                        <h1 className="text-4xl lg:text-6xl font-bold text-gray-900 mb-6">
                            Health Services <span className="text-[#95F6E3]">Status</span>
                        </h1>
                        <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">Real-time monitoring of our natural health platform services</p>

                        {/* Overall Status */}
                        <motion.div
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: 0.3 }}
                            className={`inline-flex items-center px-8 py-4 rounded-2xl border-2 ${getStatusColor()} border-current/20 backdrop-blur-sm`}>
                            <div className="flex items-center space-x-3">
                                {loading ? (
                                    <Clock className="w-6 h-6 animate-spin" />
                                ) : getOverallStatus() === 'all-operational' ? (
                                    <CheckCircle className="w-6 h-6" />
                                ) : (
                                    <XCircle className="w-6 h-6" />
                                )}
                                <span className="text-xl font-semibold">{getStatusMessage()}</span>
                            </div>
                        </motion.div>
                    </motion.div>
                </div>
            </div>

            {/* Summary Stats */}
            <div className="max-w-7xl mx-auto px-6 mb-12">
                <motion.div
                    initial={{ opacity: 0, y: 40 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 }}
                    className="bg-white/60 backdrop-blur-sm rounded-3xl p-8 border border-[#95F6E3]/20 shadow-lg">
                    <div className="grid md:grid-cols-4 gap-8 text-center">
                        <div className="bg-[#95F6E3]/10 rounded-2xl p-6">
                            <TrendingUp className="w-8 h-8 text-gray-700 mx-auto mb-3" />
                            <div className="text-3xl font-bold text-gray-900 mb-2">{services.length}</div>
                            <div className="text-gray-700 font-medium">Total Services</div>
                        </div>
                        <div className="bg-[#95F6E3]/10 rounded-2xl p-6">
                            <Globe className="w-8 h-8 text-gray-700 mx-auto mb-3" />
                            <div className="text-3xl font-bold text-gray-900 mb-2">{getTotalEndpoints()}</div>
                            <div className="text-gray-700 font-medium">Total Endpoints</div>
                        </div>
                        <div className="bg-[#95F6E3]/10 rounded-2xl p-6">
                            <CheckCircle className="w-8 h-8 text-gray-700 mx-auto mb-3" />
                            <div className="text-3xl font-bold text-gray-900 mb-2">
                                {Object.values(serviceStatus).filter((s) => s?.status === 'online').length}
                            </div>
                            <div className="text-gray-700 font-medium">Services Online</div>
                        </div>
                        <div className="bg-[#95F6E3]/10 rounded-2xl p-6">
                            <Activity className="w-8 h-8 text-gray-700 mx-auto mb-3" />
                            <div className="text-3xl font-bold text-gray-900 mb-2">99.9%</div>
                            <div className="text-gray-700 font-medium">Uptime Target</div>
                        </div>
                    </div>
                </motion.div>
            </div>

            {/* Services Grid */}
            <div className="max-w-7xl mx-auto px-6 pb-20">
                <div className="grid lg:grid-cols-2 gap-8">
                    {services.map((service, index) => {
                        const Icon = service.icon
                        const status = serviceStatus[service.id]

                        return (
                            <motion.div
                                key={service.id}
                                initial={{ opacity: 0, y: 40 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: index * 0.1 }}
                                className="bg-white/80 backdrop-blur-sm rounded-3xl border border-[#95F6E3]/20 shadow-lg hover:shadow-2xl transition-all duration-300 overflow-hidden">
                                {/* Service Header */}
                                <div className="p-8 border-b border-gray-100">
                                    <div className="flex items-start justify-between">
                                        <div className="flex items-center space-x-4">
                                            <div className={`p-4 rounded-2xl bg-gradient-to-r ${service.color} text-white shadow-lg`}>
                                                <Icon className="w-8 h-8" />
                                            </div>
                                            <div>
                                                <h3 className="text-2xl font-bold text-gray-900 mb-2">{service.name}</h3>
                                                <p className="text-gray-600 mb-3 leading-relaxed">{service.description}</p>
                                                <div className="flex items-center space-x-4">
                                                    <StatusIndicator
                                                        status={status?.status}
                                                        compact
                                                    />
                                                    <span className="text-sm text-gray-500">{service.endpoints.length} endpoints</span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Endpoints List */}
                                <div className="p-8">
                                    <h4 className="text-lg font-semibold text-gray-900 mb-4">Available Endpoints:</h4>
                                    <div className="grid gap-3">
                                        {service.endpoints.map((endpoint, endpointIndex) => (
                                            <motion.div
                                                key={endpointIndex}
                                                initial={{ opacity: 0, x: -20 }}
                                                animate={{ opacity: 1, x: 0 }}
                                                transition={{ delay: index * 0.1 + endpointIndex * 0.02 }}
                                                className="flex items-center space-x-3 p-3 bg-[#95F6E3]/5 rounded-xl border border-[#95F6E3]/10 hover:bg-[#95F6E3]/10 transition-colors">
                                                <div className="w-2 h-2 bg-[#95F6E3] rounded-full flex-shrink-0"></div>
                                                <span className="text-gray-700 font-medium">{endpoint}</span>
                                            </motion.div>
                                        ))}
                                    </div>
                                </div>
                            </motion.div>
                        )
                    })}
                </div>

                {/* Footer Info */}
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 1 }}
                    className="text-center mt-16 bg-white/60 backdrop-blur-sm rounded-3xl p-8 border border-[#95F6E3]/20 shadow-lg">
                    <h3 className="text-xl font-semibold text-gray-900 mb-4">Monitoring Information</h3>
                    <div className="grid md:grid-cols-3 gap-6 text-gray-700">
                        <div>
                            <div className="font-semibold mb-2">Real-time Updates</div>
                            <p className="text-sm text-gray-600">Status refreshes every 30 seconds</p>
                        </div>
                        <div>
                            <div className="font-semibold mb-2">Last Updated</div>
                            <p className="text-sm text-gray-600">{currentDate}</p>
                        </div>
                        <div>
                            <div className="font-semibold mb-2">Service Coverage</div>
                            <p className="text-sm text-gray-600">Complete natural health ecosystem</p>
                        </div>
                    </div>
                </motion.div>
            </div>
        </div>
    )
}

export default ApiDocsPage
