import mongoose from 'mongoose'
import orderModel from '../../models/order.model.js'
import productModel from '../../models/product.model.js'
import userModel from '../../models/user.model.js'
import consultationModel from '../../models/consultation.model.js'
import httpError from '../../util/httpError.js'
import responseMessage from '../../constant/responseMessage.js'
import { EOrderStatus, EPaymentStatus, EConsultationStatus } from '../../constant/application.js'

const self = (req, res) => {
    res.status(200).json({
        success: true,
        message: 'Admin Dashboard Controller is working!',
        data: null
    })
}

const getDateRange = (filter) => {
    // Use Indian timezone (UTC+5:30)
    const now = new Date()
    const indianOffset = 5.5 * 60 * 60 * 1000; // 5:30 hours in milliseconds
    const indianNow = new Date(now.getTime() + indianOffset)

    // Get start and end of day in Indian timezone, then convert back to UTC for database query
    const startOfDay = new Date(indianNow)
    startOfDay.setHours(0, 0, 0, 0)
    const startOfDayUTC = new Date(startOfDay.getTime() - indianOffset)

    const endOfDay = new Date(indianNow)
    endOfDay.setHours(23, 59, 59, 999)
    const endOfDayUTC = new Date(endOfDay.getTime() - indianOffset)

    switch (filter) {
        case 'today':
            return { start: startOfDayUTC, end: endOfDayUTC }
        case '7d':
            return {
                start: new Date(startOfDayUTC.getTime() - 6 * 24 * 60 * 60 * 1000),
                end: endOfDayUTC
            }
        case '30d':
            return {
                start: new Date(startOfDayUTC.getTime() - 29 * 24 * 60 * 60 * 1000),
                end: endOfDayUTC
            }
        case '15d':
            return {
                start: new Date(startOfDayUTC.getTime() - 14 * 24 * 60 * 60 * 1000),
                end: endOfDayUTC
            }
        case '45d':
            return {
                start: new Date(startOfDayUTC.getTime() - 44 * 24 * 60 * 60 * 1000),
                end: endOfDayUTC
            }
        case '60d':
            return {
                start: new Date(startOfDayUTC.getTime() - 59 * 24 * 60 * 60 * 1000),
                end: endOfDayUTC
            }
        default:
            return {
                start: new Date(startOfDayUTC.getTime() - 29 * 24 * 60 * 60 * 1000),
                end: endOfDayUTC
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
            // Enhanced Revenue Analytics
            totalRevenueStats,
            codStats,
            prepaidStats,
            orderCounts,
            orderStatusBreakdown,
            customerCount,
            productCount,
            todayStats,
            revenueOverTime,
            topProducts,
            categoryDistribution,
            recentOrders,
            consultationStats,
            todayConsultations
        ] = await Promise.all([
            // 1) Total Revenue - Payment Complete and Delivered
            orderModel.aggregate([
                {
                    $match: {
                        ...matchCondition,
                        status: {
                            $in: [EOrderStatus.CONFIRMED, EOrderStatus.DELIVERED, EOrderStatus.PROCESSING, EOrderStatus.SHIPPED]
                        },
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

            // COD Revenue Analytics
            orderModel.aggregate([
                {
                    $match: {
                        ...matchCondition,
                        'payment.method': 'cod'
                    }
                },
                {
                    $group: {
                        _id: {
                            status: '$status',
                            paymentStatus: '$payment.status'
                        },
                        revenue: { $sum: '$pricing.total' },
                        count: { $sum: 1 }
                    }
                }
            ]),

            // Prepaid Revenue Analytics
            orderModel.aggregate([
                {
                    $match: {
                        ...matchCondition,
                        'payment.method': { $ne: 'cod' }
                    }
                },
                {
                    $group: {
                        _id: {
                            status: '$status',
                            paymentStatus: '$payment.status'
                        },
                        revenue: { $sum: '$pricing.total' },
                        count: { $sum: 1 }
                    }
                }
            ]),

            // Order Count Analytics
            orderModel.aggregate([
                {
                    $match: matchCondition
                },
                {
                    $group: {
                        _id: {
                            paymentMethod: '$payment.method',
                            status: '$status'
                        },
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
                                    {
                                        $or: [
                                            // { $eq: ['$payment.status', EPaymentStatus.SUCCESS] },
                                            { $in: ['$status', [...Object.values(EOrderStatus)]] }
                                        ]
                                    },
                                    '$pricing.total',
                                    0
                                ]
                            }
                        }
                    }
                }
            ]),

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

            // Enhanced Today's Stats - Using simpler date calculation
            orderModel.aggregate([
                {
                    $addFields: {
                        // Convert UTC to Indian timezone (UTC+5:30)
                        indianTime: {
                            $dateAdd: {
                                startDate: '$createdAt',
                                unit: 'minute',
                                amount: 330 // 5.5 hours = 330 minutes
                            }
                        }
                    }
                },
                {
                    $match: {
                        $expr: {
                            $and: [
                                {
                                    $eq: [
                                        { $dateToString: { format: '%Y-%m-%d', date: '$indianTime' } },
                                        { $dateToString: { format: '%Y-%m-%d', date: { $dateAdd: { startDate: new Date(), unit: 'minute', amount: 330 } } } }
                                    ]
                                }
                            ]
                        }
                    }
                },
                {
                    $group: {
                        _id: {
                            status: '$status',
                            paymentMethod: '$payment.method',
                            paymentStatus: '$payment.status'
                        },
                        count: { $sum: 1 },
                        revenue: { $sum: '$pricing.total' }
                    }
                }
            ]),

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
                    $addFields: {
                        indianTime: {
                            $dateAdd: {
                                startDate: '$createdAt',
                                unit: 'hour',
                                amount: 5
                            }
                        }
                    }
                },
                {
                    $addFields: {
                        indianTime: {
                            $dateAdd: {
                                startDate: '$indianTime',
                                unit: 'minute',
                                amount: 30
                            }
                        }
                    }
                },
                {
                    $group: {
                        _id: {
                            date: {
                                $dateToString: {
                                    format: '%Y-%m-%d',
                                    date: '$indianTime'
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
                .find({ ...matchCondition, user:   { $type: "objectId" } })
                .populate('user', 'firstName lastName email phoneNumber')
                .populate('items.product', 'name slug images')
                .sort({ createdAt: -1 })
                .limit(10)
                .lean(),

            // Consultancy Stats breakdown
            consultationModel.aggregate([
                {
                    $match: matchCondition
                },
                {
                    $group: {
                        _id: '$status',
                        count: { $sum: 1 }
                    }
                }
            ]),

            // Today's Consultancies Detailed Snapshot
            consultationModel.aggregate([
                {
                    $addFields: {
                        createdIndian: { $dateAdd: { startDate: '$createdAt', unit: 'minute', amount: 330 } },
                        scheduledIndian: { $cond: [{ $eq: [{ $type: '$scheduledDate' }, 'date'] }, { $dateAdd: { startDate: '$scheduledDate', unit: 'minute', amount: 330 } }, null] },
                        acceptedIndian: { $cond: [{ $eq: [{ $type: '$acceptedAt' }, 'date'] }, { $dateAdd: { startDate: '$acceptedAt', unit: 'minute', amount: 330 } }, null] },
                        completedIndian: { $cond: [{ $eq: [{ $type: '$completedAt' }, 'date'] }, { $dateAdd: { startDate: '$completedAt', unit: 'minute', amount: 330 } }, null] },
                        cancelledIndian: { $cond: [{ $eq: [{ $type: '$cancelledAt' }, 'date'] }, { $dateAdd: { startDate: '$cancelledAt', unit: 'minute', amount: 330 } }, null] }
                    }
                },
                {
                    $project: {
                        todayStr: { $dateToString: { format: '%Y-%m-%d', date: { $dateAdd: { startDate: new Date(), unit: 'minute', amount: 330 } } } },
                        createdDay: { $dateToString: { format: '%Y-%m-%d', date: '$createdIndian' } },
                        scheduledDay: { $dateToString: { format: '%Y-%m-%d', date: '$scheduledIndian' } },
                        acceptedDay: { $dateToString: { format: '%Y-%m-%d', date: '$acceptedIndian' } },
                        completedDay: { $dateToString: { format: '%Y-%m-%d', date: '$completedIndian' } },
                        cancelledDay: { $dateToString: { format: '%Y-%m-%d', date: '$cancelledIndian' } }
                    }
                },
                {
                    $group: {
                        _id: null,
                        createdToday: { $sum: { $cond: [{ $eq: ['$createdDay', '$todayStr'] }, 1, 0] } },
                        scheduledToday: { $sum: { $cond: [{ $eq: ['$scheduledDay', '$todayStr'] }, 1, 0] } },
                        acceptedToday: { $sum: { $cond: [{ $eq: ['$acceptedDay', '$todayStr'] }, 1, 0] } },
                        completedToday: { $sum: { $cond: [{ $eq: ['$completedDay', '$todayStr'] }, 1, 0] } },
                        cancelledToday: { $sum: { $cond: [{ $eq: ['$cancelledDay', '$todayStr'] }, 1, 0] } }
                    }
                }
            ])
        ])

        // Calculate COD Revenue Metrics
        let codProcessingRevenue = 0
        let codCancelledRtpRevenue = 0
        let codTotalRevenue = 0

        codStats.forEach(stat => {
            const { status, paymentStatus } = stat._id
            const revenue = stat.revenue
            const processingStatuses = ['confirmed', 'processing', 'shipped']
            const cancelledRtpStatuses = ['pending', 'cancelled', 'refunded', 'returned']

            if (paymentStatus === EPaymentStatus.SUCCESS) {
                if (status === EOrderStatus.DELIVERED) {
                    codTotalRevenue += revenue
                } else if (processingStatuses.includes(status)) {
                    codProcessingRevenue += revenue
                }
            } else if (cancelledRtpStatuses.includes(status)) {
                codCancelledRtpRevenue += revenue
            }
        })

        // Calculate Prepaid Revenue Metrics
        let prepaidProcessingRevenue = 0
        let prepaidCancelledRtpRevenue = 0
        let prepaidTotalRevenue = 0

        prepaidStats.forEach(stat => {
            const { status, paymentStatus } = stat._id
            const revenue = stat.revenue
            const processingStatuses = ['confirmed', 'processing', 'shipped']
            const cancelledRtpStatuses = ['pending', 'cancelled', 'refunded', 'returned']

            if (paymentStatus === EPaymentStatus.SUCCESS) {
                if (status === EOrderStatus.DELIVERED) {
                    prepaidTotalRevenue += revenue
                } else if (processingStatuses.includes(status)) {
                    prepaidProcessingRevenue += revenue
                }
            } else if (cancelledRtpStatuses.includes(status)) {
                prepaidCancelledRtpRevenue += revenue
            }
        })

        // Process Order Counts
        let totalOrders = 0
        let totalCodOrders = 0
        let totalPrepaidOrders = 0

        orderCounts.forEach(order => {
            const count = order.count
            totalOrders += count

            if (order._id.paymentMethod === 'cod') {
                totalCodOrders += count
            } else {
                totalPrepaidOrders += count
            }
        })

        // Process Today's Enhanced Stats
        const todayBreakdown = {
            totalOrders: 0,
            totalRevenue: 0,
            totalPendingRevenue: 0,
            totalCodOrders: 0,
            totalPrepaidOrders: 0,
            totalPendingPaymentFailOrders: 0,
            totalProcessingOrders: 0,
            totalShipped: 0,
            totalDelivered: 0,
            totalCancelled: 0,
            totalRefunded: 0,
            totalReturned: 0
        }

        todayStats.forEach(stat => {
            const { status, paymentMethod, paymentStatus } = stat._id
            const count = stat.count
            const revenue = stat.revenue

            todayBreakdown.totalOrders += count

            if (paymentStatus === EPaymentStatus.SUCCESS) {
                todayBreakdown.totalRevenue += revenue
            } else {
                todayBreakdown.totalPendingRevenue += revenue
            }

            if (status !== EOrderStatus.CANCELLED && status !== EOrderStatus.REFUNDED && status !== EOrderStatus.RETURNED) {
                if (paymentMethod === 'cod') {
                    todayBreakdown.totalCodOrders += count
                } else {
                    todayBreakdown.totalPrepaidOrders += count
                }
            }

            if (paymentStatus !== EPaymentStatus.SUCCESS) {
                todayBreakdown.totalPendingPaymentFailOrders += count
            }

            switch (status) {
                case EOrderStatus.PROCESSING:
                    todayBreakdown.totalProcessingOrders += count
                    break
                case EOrderStatus.SHIPPED:
                    todayBreakdown.totalShipped += count
                    break
                case EOrderStatus.DELIVERED:
                    todayBreakdown.totalDelivered += count
                    break
                case EOrderStatus.CANCELLED:
                    todayBreakdown.totalCancelled += count
                    break
                case EOrderStatus.REFUNDED:
                    todayBreakdown.totalRefunded += count
                    break
                case EOrderStatus.RETURNED:
                    todayBreakdown.totalReturned += count
                    break
            }
        })

        // Process order status breakdown with all statuses
        const statusStats = {
            pending: { count: 0, revenue: 0 },
            confirmed: { count: 0, revenue: 0 },
            processing: { count: 0, revenue: 0 },
            shipped: { count: 0, revenue: 0 },
            delivered: { count: 0, revenue: 0 },
            cancelled: { count: 0, revenue: 0 },
            refunded: { count: 0, revenue: 0 },
            returned: { count: 0, revenue: 0 }
        }

        orderStatusBreakdown.forEach(status => {
            if (statusStats[status._id]) {
                statusStats[status._id] = {
                    count: status.count,
                    revenue: status.revenue
                }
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

        const currentTotalRevenue = totalRevenueStats[0]?.totalRevenue || 0
        const prevRevenue = previousRevenue[0]?.totalRevenue || 0

        res.status(200).json({
            success: true,
            message: responseMessage.SUCCESS,
            data: {
                overview: {
                    // 1) Total Revenue (Delivered + Payment Success)
                    totalRevenue: currentTotalRevenue,

                    // 2) COD Processing Revenue  
                    codProcessingRevenue: codProcessingRevenue,

                    // 3) Total COD Revenue (Delivered)
                    totalCodRevenue: codTotalRevenue,

                    // 4) COD Cancelled/RTP Revenue
                    codCancelledRtpRevenue: codCancelledRtpRevenue,

                    // 5) Prepaid Processing Revenue
                    prepaidProcessingRevenue: prepaidProcessingRevenue,

                    // 6) Total Prepaid Revenue (Delivered)
                    totalPrepaidRevenue: prepaidTotalRevenue,

                    // 7) Prepaid Cancelled/RTP Revenue
                    prepaidCancelledRtpRevenue: prepaidCancelledRtpRevenue,

                    // 8) Order Counts
                    totalOrders: totalOrders,
                    totalCodOrders: totalCodOrders,
                    totalPrepaidOrders: totalPrepaidOrders,

                    // 9) Active Products & Customers
                    activeProducts: productCount,
                    totalCustomers: customerCount,

                    growth: {
                        revenue: calculateGrowth(currentTotalRevenue, prevRevenue),
                        orders: calculateGrowth(totalOrders, previousOrders),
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
                consultationOverview: {
                    today: {
                        created: todayConsultations[0]?.createdToday || 0,
                        scheduled: todayConsultations[0]?.scheduledToday || 0,
                        accepted: todayConsultations[0]?.acceptedToday || 0,
                        completed: todayConsultations[0]?.completedToday || 0,
                        cancelled: todayConsultations[0]?.cancelledToday || 0
                    },
                    range: {
                        total: consultationStats.reduce((acc, curr) => acc + curr.count, 0),
                        pending: consultationStats.find(s => s._id === EConsultationStatus.PENDING)?.count || 0,
                        accepted: consultationStats.find(s => s._id === EConsultationStatus.ACCEPTED)?.count || 0,
                        completed: consultationStats.find(s => s._id === EConsultationStatus.COMPLETED)?.count || 0,
                        cancelled: consultationStats.find(s => s._id === EConsultationStatus.CANCELLED)?.count || 0,
                        rejected: consultationStats.find(s => s._id === EConsultationStatus.REJECTED)?.count || 0
                    }
                },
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