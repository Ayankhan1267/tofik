import mongoose from 'mongoose'
import orderModel from '../../models/order.model.js'
import productModel from '../../models/product.model.js'
import userModel from '../../models/user.model.js'
import httpError from '../../util/httpError.js'
import responseMessage from '../../constant/responseMessage.js'
import { EOrderStatus, EPaymentStatus } from '../../constant/application.js'

const self = (req, res) => {
    res.status(200).json({
        success: true,
        message: 'Admin Dashboard Controller is working!',
        data: null
    })
}

const getDateRange = (filter) => {
    const now = new Date()
    const startOfDay = new Date(now)
    startOfDay.setHours(0, 0, 0, 0)
    const endOfDay = new Date(now)
    endOfDay.setHours(23, 59, 59, 999)

    switch (filter) {
        case 'today':
            return { start: startOfDay, end: endOfDay }
        case '7d':
            return {
                start: new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000),
                end: endOfDay
            }
        case '30d':
            return {
                start: new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000),
                end: endOfDay
            }
        case '15d':
            return {
                start: new Date(now.getTime() - 15 * 24 * 60 * 60 * 1000),
                end: endOfDay
            }
        case '45d':
            return {
                start: new Date(now.getTime() - 45 * 24 * 60 * 60 * 1000),
                end: endOfDay
            }
        case '60d':
            return {
                start: new Date(now.getTime() - 60 * 24 * 60 * 60 * 1000),
                end: endOfDay
            }
        default:
            return {
                start: new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000),
                end: endOfDay
            }
    }
}

const getDashboardStats = async (req, res, next) => {
    try {
        const { filter = '30d', startDate, endDate } = req.query

        let dateRange
        if (startDate && endDate) {
            dateRange = {
                start: new Date(startDate),
                end: new Date(endDate)
            }
        } else {
            dateRange = getDateRange(filter)
        }

        const matchCondition = {
            createdAt: {
                $gte: dateRange.start,
                $lte: dateRange.end
            }
        }

        // Parallel execution for better performance
        const [
            totalRevenue,
            totalOrders,
            orderStatusBreakdown,
            todayStats,
            customerCount,
            productCount,
            revenueOverTime,
            topProducts,
            categoryDistribution,
            recentOrders
        ] = await Promise.all([
            // Total Revenue (excluding cancelled orders)
            orderModel.aggregate([
                {
                    $match: {
                        ...matchCondition,
                        status: { $nin: [EOrderStatus.CANCELLED] },
                        'payment.status': EPaymentStatus.SUCCESS
                    }
                },
                {
                    $group: {
                        _id: null,
                        totalRevenue: { $sum: '$pricing.total' },
                        count: { $sum: 1 }
                    }
                }
            ]),

            // Total Orders
            orderModel.aggregate([
                {
                    $match: {
                        ...matchCondition,
                        status: { $nin: [EOrderStatus.CANCELLED] }
                    }
                },
                {
                    $group: {
                        _id: null,
                        count: { $sum: 1 }
                    }
                }
            ]),

            // Order Status Breakdown
            orderModel.aggregate([
                {
                    $match: matchCondition
                },
                {
                    $group: {
                        _id: '$status',
                        count: { $sum: 1 },
                        revenue: {
                            $sum: {
                                $cond: [
                                    { $eq: ['$payment.status', EPaymentStatus.SUCCESS] },
                                    '$pricing.total',
                                    0
                                ]
                            }
                        }
                    }
                }
            ]),

            // Today's Stats
            (async () => {
                const todayRange = getDateRange('today')
                return await orderModel.aggregate([
                    {
                        $match: {
                            createdAt: {
                                $gte: todayRange.start,
                                $lte: todayRange.end
                            }
                        }
                    },
                    {
                        $group: {
                            _id: '$status',
                            count: { $sum: 1 },
                            revenue: {
                                $sum: {
                                    $cond: [
                                        {
                                            $and: [
                                                { $eq: ['$payment.status', EPaymentStatus.SUCCESS] },
                                                { $ne: ['$status', EOrderStatus.CANCELLED] }
                                            ]
                                        },
                                        '$pricing.total',
                                        0
                                    ]
                                }
                            }
                        }
                    }
                ])
            })(),

            // Customer Count
            userModel.countDocuments({
                createdAt: {
                    $gte: dateRange.start,
                    $lte: dateRange.end
                }
            }),

            // Active Products Count
            productModel.countDocuments({
                status: 'active'
            }),

            // Revenue Over Time (Daily breakdown)
            orderModel.aggregate([
                {
                    $match: {
                        ...matchCondition,
                        status: { $nin: [EOrderStatus.CANCELLED] },
                        'payment.status': EPaymentStatus.SUCCESS
                    }
                },
                {
                    $group: {
                        _id: {
                            date: {
                                $dateToString: {
                                    format: '%Y-%m-%d',
                                    date: '$createdAt'
                                }
                            }
                        },
                        revenue: { $sum: '$pricing.total' },
                        orders: { $sum: 1 }
                    }
                },
                {
                    $sort: { '_id.date': 1 }
                }
            ]),

            // Top Products
            orderModel.aggregate([
                {
                    $match: {
                        ...matchCondition,
                        status: { $nin: [EOrderStatus.CANCELLED] }
                    }
                },
                {
                    $unwind: '$items'
                },
                {
                    $group: {
                        _id: '$items.product',
                        totalSales: { $sum: '$items.quantity' },
                        totalRevenue: { $sum: '$items.price.final' },
                        orderCount: { $sum: 1 }
                    }
                },
                {
                    $lookup: {
                        from: 'products',
                        localField: '_id',
                        foreignField: '_id',
                        as: 'productInfo'
                    }
                },
                {
                    $unwind: '$productInfo'
                },
                {
                    $project: {
                        _id: 1,
                        name: '$productInfo.name',
                        slug: '$productInfo.slug',
                        image: { $arrayElemAt: ['$productInfo.images.url', 0] },
                        totalSales: 1,
                        totalRevenue: 1,
                        orderCount: 1
                    }
                },
                {
                    $sort: { totalSales: -1 }
                },
                {
                    $limit: 10
                }
            ]),

            // Category Distribution
            orderModel.aggregate([
                {
                    $match: {
                        ...matchCondition,
                        status: { $nin: [EOrderStatus.CANCELLED] }
                    }
                },
                {
                    $unwind: '$items'
                },
                {
                    $lookup: {
                        from: 'products',
                        localField: 'items.product',
                        foreignField: '_id',
                        as: 'productInfo'
                    }
                },
                {
                    $unwind: '$productInfo'
                },
                {
                    $group: {
                        _id: '$productInfo.category',
                        count: { $sum: '$items.quantity' },
                        revenue: { $sum: '$items.price.final' }
                    }
                },
                {
                    $sort: { count: -1 }
                }
            ]),

            // Recent Orders
            orderModel
                .find(matchCondition)
                .populate('user', 'firstName lastName email phoneNumber')
                .populate('items.product', 'name slug images')
                .sort({ createdAt: -1 })
                .limit(10)
                .lean()
        ])

        // Process order status breakdown
        const statusStats = {
            pending: { count: 0, revenue: 0 },
            confirmed: { count: 0, revenue: 0 },
            processing: { count: 0, revenue: 0 },
            shipped: { count: 0, revenue: 0 },
            delivered: { count: 0, revenue: 0 },
            cancelled: { count: 0, revenue: 0 },
            refunded: { count: 0, revenue: 0 }
        }

        orderStatusBreakdown.forEach(status => {
            if (statusStats[status._id]) {
                statusStats[status._id] = {
                    count: status.count,
                    revenue: status.revenue
                }
            }
        })

        // Process today's stats
        const todayBreakdown = {
            orders: 0,
            revenue: 0,
            pending: 0,
            processing: 0,
            shipped: 0,
            delivered: 0,
            cancelled: 0
        }

        todayStats.forEach(stat => {
            todayBreakdown.orders += stat.count
            todayBreakdown.revenue += stat.revenue
            if (todayBreakdown[stat._id] !== undefined) {
                todayBreakdown[stat._id] = stat.count
            }
        })

        // Calculate growth percentages (comparing with previous period)
        const previousPeriodStart = new Date(dateRange.start.getTime() - (dateRange.end.getTime() - dateRange.start.getTime()))
        const previousPeriodEnd = dateRange.start

        const [previousRevenue, previousOrders, previousCustomers] = await Promise.all([
            orderModel.aggregate([
                {
                    $match: {
                        createdAt: {
                            $gte: previousPeriodStart,
                            $lte: previousPeriodEnd
                        },
                        status: { $nin: [EOrderStatus.CANCELLED] },
                        'payment.status': EPaymentStatus.SUCCESS
                    }
                },
                {
                    $group: {
                        _id: null,
                        totalRevenue: { $sum: '$pricing.total' }
                    }
                }
            ]),
            orderModel.countDocuments({
                createdAt: {
                    $gte: previousPeriodStart,
                    $lte: previousPeriodEnd
                },
                status: { $nin: [EOrderStatus.CANCELLED] }
            }),
            userModel.countDocuments({
                createdAt: {
                    $gte: previousPeriodStart,
                    $lte: previousPeriodEnd
                }
            })
        ])

        const calculateGrowth = (current, previous) => {
            if (previous === 0) return current > 0 ? 100 : 0
            return ((current - previous) / previous) * 100
        }

        const currentRevenue = totalRevenue[0]?.totalRevenue || 0
        const currentOrders = totalOrders[0]?.count || 0
        const prevRevenue = previousRevenue[0]?.totalRevenue || 0

        res.status(200).json({
            success: true,
            message: responseMessage.SUCCESS,
            data: {
                overview: {
                    totalRevenue: currentRevenue,
                    totalOrders: currentOrders,
                    totalCustomers: customerCount,
                    activeProducts: productCount,
                    growth: {
                        revenue: calculateGrowth(currentRevenue, prevRevenue),
                        orders: calculateGrowth(currentOrders, previousOrders),
                        customers: calculateGrowth(customerCount, previousCustomers)
                    }
                },
                todayStats: todayBreakdown,
                orderStats: statusStats,
                revenueOverTime: revenueOverTime.map(item => ({
                    date: item._id.date,
                    revenue: item.revenue,
                    orders: item.orders
                })),
                topProducts: topProducts,
                categoryDistribution: categoryDistribution.map(cat => ({
                    category: cat._id,
                    count: cat.count,
                    revenue: cat.revenue,
                    percentage: 0 // Will be calculated on frontend
                })),
                recentOrders: recentOrders.map(order => ({
                    id: order._id,
                    orderNumber: order.orderNumber,
                    customer: {
                        name: `${order.user?.firstName || ''} ${order.user?.lastName || ''}`.trim(),
                        email: order.user?.email,
                        phone: order.user?.phoneNumber
                    },
                    items: order.items.map(item => ({
                        name: item.productSnapshot?.name || item.product?.name,
                        quantity: item.quantity,
                        price: item.price.final,
                        image: item.productSnapshot?.image || item.product?.images?.[0]?.url
                    })),
                    total: order.pricing.total,
                    status: order.status,
                    paymentStatus: order.payment.status,
                    createdAt: order.createdAt
                })),
                filters: {
                    applied: filter,
                    dateRange: {
                        start: dateRange.start,
                        end: dateRange.end
                    }
                }
            }
        })
    } catch (error) {
        console.error('Dashboard stats error:', error)
        httpError(next, error, req, 500)
    }
}

const getAnalyticsStats = async (req, res, next) => {
    try {
        const { filter = '30d', startDate, endDate } = req.query

        let dateRange
        if (startDate && endDate) {
            dateRange = {
                start: new Date(startDate),
                end: new Date(endDate)
            }
        } else {
            dateRange = getDateRange(filter)
        }

        const matchCondition = {
            createdAt: {
                $gte: dateRange.start,
                $lte: dateRange.end
            }
        }

        const [
            productAnalytics,
            orderAnalytics,
            customerAnalytics,
            conversionMetrics,
            topPerformingProducts,
            categoryPerformance,
            skinTypeAnalytics,
            subscriptionAnalytics
        ] = await Promise.all([
            // Product Analytics
            productModel.aggregate([
                {
                    $match: {
                        createdAt: {
                            $gte: dateRange.start,
                            $lte: dateRange.end
                        }
                    }
                },
                {
                    $group: {
                        _id: '$status',
                        count: { $sum: 1 }
                    }
                }
            ]),

            // Order Analytics with more detailed breakdown
            orderModel.aggregate([
                {
                    $match: matchCondition
                },
                {
                    $group: {
                        _id: {
                            status: '$status',
                            paymentMethod: '$payment.method'
                        },
                        count: { $sum: 1 },
                        avgOrderValue: { $avg: '$pricing.total' },
                        totalRevenue: {
                            $sum: {
                                $cond: [
                                    { $eq: ['$payment.status', EPaymentStatus.SUCCESS] },
                                    '$pricing.total',
                                    0
                                ]
                            }
                        }
                    }
                }
            ]),

            // Customer Analytics
            userModel.aggregate([
                {
                    $match: {
                        createdAt: {
                            $gte: dateRange.start,
                            $lte: dateRange.end
                        }
                    }
                },
                {
                    $group: {
                        _id: {
                            month: { $month: '$createdAt' },
                            year: { $year: '$createdAt' }
                        },
                        newCustomers: { $sum: 1 }
                    }
                },
                {
                    $sort: { '_id.year': 1, '_id.month': 1 }
                }
            ]),

            // Conversion Metrics
            orderModel.aggregate([
                {
                    $match: matchCondition
                },
                {
                    $group: {
                        _id: null,
                        totalOrders: { $sum: 1 },
                        paidOrders: {
                            $sum: {
                                $cond: [
                                    { $eq: ['$payment.status', EPaymentStatus.SUCCESS] },
                                    1,
                                    0
                                ]
                            }
                        },
                        cancelledOrders: {
                            $sum: {
                                $cond: [
                                    { $eq: ['$status', EOrderStatus.CANCELLED] },
                                    1,
                                    0
                                ]
                            }
                        },
                        deliveredOrders: {
                            $sum: {
                                $cond: [
                                    { $eq: ['$status', EOrderStatus.DELIVERED] },
                                    1,
                                    0
                                ]
                            }
                        }
                    }
                }
            ]),

            // Top Performing Products (detailed)
            orderModel.aggregate([
                {
                    $match: {
                        ...matchCondition,
                        status: { $nin: [EOrderStatus.CANCELLED] }
                    }
                },
                {
                    $unwind: '$items'
                },
                {
                    $group: {
                        _id: '$items.product',
                        totalQuantitySold: { $sum: '$items.quantity' },
                        totalRevenue: { $sum: '$items.price.final' },
                        uniqueOrders: { $addToSet: '$_id' },
                        avgPrice: { $avg: '$items.price.final' }
                    }
                },
                {
                    $lookup: {
                        from: 'products',
                        localField: '_id',
                        foreignField: '_id',
                        as: 'productInfo'
                    }
                },
                {
                    $unwind: '$productInfo'
                },
                {
                    $project: {
                        _id: 1,
                        name: '$productInfo.name',
                        category: '$productInfo.category',
                        totalQuantitySold: 1,
                        totalRevenue: 1,
                        uniqueOrders: { $size: '$uniqueOrders' },
                        avgPrice: 1,
                        conversionRate: {
                            $multiply: [
                                { $divide: ['$totalQuantitySold', { $size: '$uniqueOrders' }] },
                                100
                            ]
                        }
                    }
                },
                {
                    $sort: { totalRevenue: -1 }
                },
                {
                    $limit: 15
                }
            ]),

            // Category Performance
            orderModel.aggregate([
                {
                    $match: {
                        ...matchCondition,
                        status: { $nin: [EOrderStatus.CANCELLED] }
                    }
                },
                {
                    $unwind: '$items'
                },
                {
                    $lookup: {
                        from: 'products',
                        localField: 'items.product',
                        foreignField: '_id',
                        as: 'productInfo'
                    }
                },
                {
                    $unwind: '$productInfo'
                },
                {
                    $group: {
                        _id: '$productInfo.category',
                        totalSales: { $sum: '$items.quantity' },
                        totalRevenue: { $sum: '$items.price.final' },
                        uniqueProducts: { $addToSet: '$items.product' },
                        avgOrderValue: { $avg: '$items.price.final' }
                    }
                },
                {
                    $project: {
                        category: '$_id',
                        totalSales: 1,
                        totalRevenue: 1,
                        uniqueProducts: { $size: '$uniqueProducts' },
                        avgOrderValue: 1
                    }
                },
                {
                    $sort: { totalRevenue: -1 }
                }
            ]),

            // Skin Type Analytics
            orderModel.aggregate([
                {
                    $match: {
                        ...matchCondition,
                        status: { $nin: [EOrderStatus.CANCELLED] }
                    }
                },
                {
                    $unwind: '$items'
                },
                {
                    $lookup: {
                        from: 'products',
                        localField: 'items.product',
                        foreignField: '_id',
                        as: 'productInfo'
                    }
                },
                {
                    $unwind: '$productInfo'
                },
                {
                    $unwind: '$productInfo.skinType'
                },
                {
                    $group: {
                        _id: '$productInfo.skinType',
                        totalSales: { $sum: '$items.quantity' },
                        totalRevenue: { $sum: '$items.price.final' },
                        uniqueOrders: { $addToSet: '$_id' }
                    }
                },
                {
                    $project: {
                        skinType: '$_id',
                        totalSales: 1,
                        totalRevenue: 1,
                        uniqueOrders: { $size: '$uniqueOrders' }
                    }
                },
                {
                    $sort: { totalRevenue: -1 }
                }
            ]),

            // Subscription Analytics
            orderModel.aggregate([
                {
                    $match: {
                        ...matchCondition,
                        type: 'subscription'
                    }
                },
                {
                    $group: {
                        _id: {
                            status: '$status',
                            interval: '$subscription.interval',
                            isActive: '$subscription.isActive'
                        },
                        count: { $sum: 1 },
                        totalRevenue: {
                            $sum: {
                                $cond: [
                                    { $eq: ['$payment.status', EPaymentStatus.SUCCESS] },
                                    '$pricing.total',
                                    0
                                ]
                            }
                        }
                    }
                }
            ])
        ])

        // Calculate total metrics for percentages
        const totalProducts = await productModel.countDocuments()
        const totalUsers = await userModel.countDocuments()

        res.status(200).json({
            success: true,
            message: responseMessage.SUCCESS,
            data: {
                overview: {
                    totalProducts,
                    totalUsers,
                    dateRange: {
                        start: dateRange.start,
                        end: dateRange.end
                    }
                },
                productAnalytics: {
                    byStatus: productAnalytics,
                    total: totalProducts
                },
                orderAnalytics: orderAnalytics.reduce((acc, curr) => {
                    const key = `${curr._id.status}_${curr._id.paymentMethod}`
                    acc[key] = {
                        count: curr.count,
                        avgOrderValue: curr.avgOrderValue,
                        totalRevenue: curr.totalRevenue
                    }
                    return acc
                }, {}),
                customerAnalytics: {
                    acquisitionTrend: customerAnalytics,
                    total: totalUsers
                },
                conversionMetrics: conversionMetrics[0] || {
                    totalOrders: 0,
                    paidOrders: 0,
                    cancelledOrders: 0,
                    deliveredOrders: 0
                },
                topPerformingProducts: topPerformingProducts,
                categoryPerformance: categoryPerformance,
                skinTypeAnalytics: skinTypeAnalytics,
                subscriptionAnalytics: subscriptionAnalytics,
                filters: {
                    applied: filter,
                    dateRange: {
                        start: dateRange.start,
                        end: dateRange.end
                    }
                }
            }
        })
    } catch (error) {
        console.error('Analytics error:', error)
        httpError(next, error, req, 500)
    }
}

export default {
    self,
    getDashboardStats,
    getAnalyticsStats
}