import responseMessage from '../../constant/responseMessage.js'
import httpError from '../../util/httpError.js'
import httpResponse from '../../util/httpResponse.js'
import userModel from '../../models/user.model.js'
import orderModel from '../../models/order.model.js'
import reviewModel from '../../models/review.model.js'
import consultationModel from '../../models/consultation.model.js'
import { EUserRole, EOrderStatus } from '../../constant/application.js'

export default {
    self: (req, res, next) => {
        try {
            httpResponse(req, res, 200, responseMessage.SERVICE('Admin Customer Management'))
        } catch (err) {
            httpError(next, err, req, 500)
        }
    },

    getAllCustomers: async (req, res, next) => {
        try {
            const { 
                page = 1, 
                limit = 20, 
                search, 
                status, 
                sortBy = 'createdAt', 
                sortOrder = 'desc' 
            } = req.query

            const filter = {
                role: EUserRole.USER,
                isDeleted: false
            }

            if (status) {
                filter.isActive = status === 'active'
            }

            if (search) {
                filter.$or = [
                    { firstName: { $regex: search, $options: 'i' } },
                    { lastName: { $regex: search, $options: 'i' } },
                    { email: { $regex: search, $options: 'i' } },
                    { phoneNumber: { $regex: search, $options: 'i' } }
                ]
            }

            const skip = (Number(page) - 1) * Number(limit)
            const sortObj = { [sortBy]: sortOrder === 'desc' ? -1 : 1 }

            const customers = await userModel
                .find(filter)
                .select('-otp -__v')
                .sort(sortObj)
                .skip(skip)
                .limit(Number(limit))
                .lean()

            const total = await userModel.countDocuments(filter)

            // Add order statistics for each customer
            const customerIds = customers.map(customer => customer._id)
            const orderStats = await orderModel.aggregate([
                {
                    $match: {
                        user: { $in: customerIds }
                    }
                },
                {
                    $group: {
                        _id: '$user',
                        totalOrders: { $sum: 1 },
                        totalSpent: { $sum: '$pricing.total' },
                        lastOrderDate: { $max: '$createdAt' }
                    }
                }
            ])

            // Add consultation status for each customer
            const consultations = await consultationModel
                .find({ user: { $in: customerIds } })
                .populate('assignedSpecialist', 'name email')
                .sort({ createdAt: -1 })
                .lean()

            const consultationMap = new Map()
            consultations.forEach(c => {
                const userId = c.user.toString()
                if (!consultationMap.has(userId)) {
                    consultationMap.set(userId, c)
                }
            })

            const statsMap = new Map(orderStats.map(stat => [stat._id.toString(), stat]))
            const customersWithStats = customers.map(customer => ({
                ...customer,
                orderStats: statsMap.get(customer._id.toString()) || {
                    totalOrders: 0,
                    totalSpent: 0,
                    lastOrderDate: null
                },
                latestConsultation: consultationMap.get(customer._id.toString()) || null
            }))

            httpResponse(req, res, 200, responseMessage.SUCCESS, {
                customers: customersWithStats,
                pagination: {
                    current: Number(page),
                    total: Math.ceil(total / Number(limit)),
                    count: customers.length,
                    totalItems: total
                }
            })
        } catch (err) {
            httpError(next, err, req, 500)
        }
    },

    getUserDetails: async (req, res, next) => {
        try {
            const { userId } = req.params

            const user = await userModel
                .findOne({ 
                    _id: userId, 
                    role: EUserRole.USER,
                    isDeleted: false 
                })
                .select('-otp -__v')
                .lean()

            if (!user) {
                return httpError(next, new Error(responseMessage.ERROR.NOT_FOUND('Customer')), req, 404)
            }

            // Get user's order statistics
            const orderStats = await orderModel.aggregate([
                {
                    $match: { user: user._id }
                },
                {
                    $group: {
                        _id: null,
                        totalOrders: { $sum: 1 },
                        totalSpent: { $sum: '$pricing.total' },
                        averageOrderValue: { $avg: '$pricing.total' },
                        firstOrderDate: { $min: '$createdAt' },
                        lastOrderDate: { $max: '$createdAt' }
                    }
                }
            ])

            // Get status breakdown
            const statusBreakdown = await orderModel.aggregate([
                {
                    $match: { user: user._id }
                },
                {
                    $group: {
                        _id: '$status',
                        count: { $sum: 1 }
                    }
                }
            ])

            // Get subscription info
            const subscriptionInfo = await orderModel.findOne({
                user: user._id,
                type: 'subscription',
                'subscription.isActive': true
            }).select('subscription')

            // Get review count
            const reviewCount = await reviewModel.countDocuments({ user: user._id })

            const userDetails = {
                ...user,
                orderStats: orderStats[0] || {
                    totalOrders: 0,
                    totalSpent: 0,
                    averageOrderValue: 0,
                    firstOrderDate: null,
                    lastOrderDate: null
                },
                statusBreakdown,
                hasActiveSubscription: !!subscriptionInfo,
                subscriptionDetails: subscriptionInfo?.subscription || null,
                totalReviews: reviewCount
            }

            httpResponse(req, res, 200, responseMessage.SUCCESS, userDetails)
        } catch (err) {
            httpError(next, err, req, 500)
        }
    },

    getUserOrders: async (req, res, next) => {
        try {
            const { userId } = req.params
            const { 
                page = 1, 
                limit = 20, 
                status, 
                type,
                sortBy = 'createdAt', 
                sortOrder = 'desc' 
            } = req.query

            // Check if user exists and is a customer
            const user = await userModel.findOne({ 
                _id: userId, 
                role: EUserRole.USER,
                isDeleted: false 
            })

            if (!user) {
                return httpError(next, new Error(responseMessage.ERROR.NOT_FOUND('Customer')), req, 404)
            }

            const filter = { user: userId }

            if (status) filter.status = status
            if (type) filter.type = type

            const skip = (Number(page) - 1) * Number(limit)
            const sortObj = { [sortBy]: sortOrder === 'desc' ? -1 : 1 }

            const orders = await orderModel
                .find(filter)
                .populate('items.product', 'name slug images category')
                .sort(sortObj)
                .skip(skip)
                .limit(Number(limit))
                .lean()

            const total = await orderModel.countDocuments(filter)

            // Get order statistics for this user
            const orderStats = await orderModel.aggregate([
                {
                    $match: { user: user._id }
                },
                {
                    $group: {
                        _id: null,
                        totalOrders: { $sum: 1 },
                        totalSpent: { $sum: '$pricing.total' },
                        pendingOrders: {
                            $sum: { $cond: [{ $eq: ['$status', EOrderStatus.PENDING] }, 1, 0] }
                        },
                        confirmedOrders: {
                            $sum: { $cond: [{ $eq: ['$status', EOrderStatus.CONFIRMED] }, 1, 0] }
                        },
                        processingOrders: {
                            $sum: { $cond: [{ $eq: ['$status', EOrderStatus.PROCESSING] }, 1, 0] }
                        },
                        shippedOrders: {
                            $sum: { $cond: [{ $eq: ['$status', EOrderStatus.SHIPPED] }, 1, 0] }
                        },
                        deliveredOrders: {
                            $sum: { $cond: [{ $eq: ['$status', EOrderStatus.DELIVERED] }, 1, 0] }
                        },
                        cancelledOrders: {
                            $sum: { $cond: [{ $eq: ['$status', EOrderStatus.CANCELLED] }, 1, 0] }
                        },
                        refundedOrders: {
                            $sum: { $cond: [{ $eq: ['$status', EOrderStatus.REFUNDED] }, 1, 0] }
                        },
                        returnedOrders: {
                            $sum: { $cond: [{ $eq: ['$status', EOrderStatus.RETURNED] }, 1, 0] }
                        }
                    }
                }
            ])

            const stats = orderStats[0] || {
                totalOrders: 0,
                totalSpent: 0,
                pendingOrders: 0,
                confirmedOrders: 0,
                processingOrders: 0,
                shippedOrders: 0,
                deliveredOrders: 0,
                cancelledOrders: 0,
                refundedOrders: 0,
                returnedOrders: 0
            }

            httpResponse(req, res, 200, responseMessage.SUCCESS, {
                orders,
                stats,
                pagination: {
                    current: Number(page),
                    total: Math.ceil(total / Number(limit)),
                    count: orders.length,
                    totalItems: total
                }
            })
        } catch (err) {
            httpError(next, err, req, 500)
        }
    },

    getReviewsByUserId: async (req, res, next) => {
        try {
            const { userId } = req.params
            const { 
                page = 1, 
                limit = 20, 
                rating,
                sortBy = 'createdAt', 
                sortOrder = 'desc' 
            } = req.query

            // Check if user exists and is a customer
            const user = await userModel.findOne({ 
                _id: userId, 
                role: EUserRole.USER,
                isDeleted: false 
            })

            if (!user) {
                return httpError(next, new Error(responseMessage.ERROR.NOT_FOUND('Customer')), req, 404)
            }

            const filter = { user: userId }

            if (rating) filter.rating = Number(rating)

            const skip = (Number(page) - 1) * Number(limit)
            const sortObj = { [sortBy]: sortOrder === 'desc' ? -1 : 1 }

            const reviews = await reviewModel
                .find(filter)
                .populate('productId', 'name slug images category')
                .populate('orderId', 'orderNumber createdAt')
                .sort(sortObj)
                .skip(skip)
                .limit(Number(limit))
                .lean()

            const total = await reviewModel.countDocuments(filter)

            // Get review statistics for this user
            const reviewStats = await reviewModel.aggregate([
                {
                    $match: { user: user._id }
                },
                {
                    $group: {
                        _id: null,
                        totalReviews: { $sum: 1 },
                        averageRating: { $avg: '$rating' },
                        rating1Count: {
                            $sum: { $cond: [{ $eq: ['$rating', 1] }, 1, 0] }
                        },
                        rating2Count: {
                            $sum: { $cond: [{ $eq: ['$rating', 2] }, 1, 0] }
                        },
                        rating3Count: {
                            $sum: { $cond: [{ $eq: ['$rating', 3] }, 1, 0] }
                        },
                        rating4Count: {
                            $sum: { $cond: [{ $eq: ['$rating', 4] }, 1, 0] }
                        },
                        rating5Count: {
                            $sum: { $cond: [{ $eq: ['$rating', 5] }, 1, 0] }
                        }
                    }
                }
            ])

            const stats = reviewStats[0] || {
                totalReviews: 0,
                averageRating: 0,
                rating1Count: 0,
                rating2Count: 0,
                rating3Count: 0,
                rating4Count: 0,
                rating5Count: 0
            }

            httpResponse(req, res, 200, responseMessage.SUCCESS, {
                reviews,
                stats,
                pagination: {
                    current: Number(page),
                    total: Math.ceil(total / Number(limit)),
                    count: reviews.length,
                    totalItems: total
                }
            })
        } catch (err) {
            httpError(next, err, req, 500)
        }
    }
}