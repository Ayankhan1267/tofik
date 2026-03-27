import responseMessage from '../../constant/responseMessage.js'
import httpError from '../../util/httpError.js'
import httpResponse from '../../util/httpResponse.js'
import orderModel from '../../models/order.model.js'
import productModel from '../../models/product.model.js'
import userModel from '../../models/user.model.js'
import { EOrderStatus, EPaymentStatus, EPaymentMethod } from '../../constant/application.js'

export default {
    self: (req, res, next) => {
        try {
            httpResponse(req, res, 200, responseMessage.SERVICE('Admin Order Management'))
        } catch (err) {
            httpError(next, err, req, 500)
        }
    },

    getAllOrders: async (req, res, next) => {
        try {
            const { 
                page = 1, 
                limit = 20, 
                status, 
                type, 
                paymentStatus,
                search,
                sortBy = 'createdAt',
                sortOrder = 'desc',
                startDate,
                endDate,
                productId,
                customerId,
                source
            } = req.query

            const filter = {}
            
            if (status) filter.status = status
            if (type) filter.type = type
            if (paymentStatus) filter['payment.status'] = paymentStatus
            
            if (startDate || endDate) {
                filter.createdAt = {}
                if (startDate) filter.createdAt.$gte = new Date(startDate)
                if (endDate) filter.createdAt.$lte = new Date(endDate)
            }
            
            if (productId) filter['items.product'] = productId
            if (customerId) filter.user = customerId
            // Show both regular orders (with user ObjectId) AND HQ-created orders (source: 'hq')
            else filter.$and = [{ $or: [{ user: { $type: "objectId" } }, { source: 'hq' }] }]

            if (source) {
                if (source === 'website') {
                    // For legacy data where source is not set, treat it as 'website'
                    filter.source = { $in: ['website', null, undefined] }
                } else {
                    filter.source = source
                }
            }
            
            if (search) {
                filter.$or = [
                    { orderNumber: { $regex: search, $options: 'i' } },
                    { 'shippingAddress.contactName': { $regex: search, $options: 'i' } },
                    { 'shippingAddress.contactPhone': { $regex: search, $options: 'i' } }
                ]
            }

            const skip = (Number(page) - 1) * Number(limit)
            const sortObj = { [sortBy]: sortOrder === 'desc' ? -1 : 1 }

            const orders = await orderModel
                .find(filter)
                .sort(sortObj)
                .skip(skip)
                .limit(Number(limit))
                .populate('user', 'firstName lastName email phoneNumber')
                .populate('items.product', 'name slug images')

            const total = await orderModel.countDocuments(filter)

            httpResponse(req, res, 200, responseMessage.SUCCESS, {
                orders,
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

    getOrderById: async (req, res, next) => {
        try {
            const { id } = req.params

            const order = await orderModel
                .findById(id)
                .populate('user', 'firstName lastName email phoneNumber addresses')
                .populate('items.product', 'name slug images category variants')
                .populate('couponUsed.coupon', 'name code discountType')

            if (!order) {
                return httpError(next, new Error(responseMessage.ERROR.NOT_FOUND('Order')), req, 404)
            }

            httpResponse(req, res, 200, responseMessage.SUCCESS, order)

        } catch (err) {
            httpError(next, err, req, 500)
        }
    },

    updateOrderStatus: async (req, res, next) => {
        try {
            const { id } = req.params
            const { status, notes } = req.body

            const order = await orderModel.findById(id)
            if (!order) {
                return httpError(next, new Error(responseMessage.ERROR.NOT_FOUND('Order')), req, 404)
            }

            const oldStatus = order.status
            order.status = status

            if (status === EOrderStatus.DELIVERED) {
                order.actualDeliveryDate = new Date()
                order.trackingDetails.deliveredAt = new Date()
                
                if (order.type === 'subscription') {
                    order.subscription.deliveryCount += 1
                    order.subscription.nextDeliveryDate = order.calculateNextDeliveryDate()
                }
            }

            if (notes) {
                order.notes.internal = notes
            }

            await order.save()

            httpResponse(req, res, 200, responseMessage.UPDATED, {
                orderId: order._id,
                orderNumber: order.orderNumber,
                oldStatus,
                newStatus: status,
                updatedAt: new Date()
            })

        } catch (err) {
            httpError(next, err, req, 500)
        }
    },

    updateShippingDetails: async (req, res, next) => {
        try {
            const { id } = req.params
            const { trackingNumber, carrier, estimatedDeliveryDate } = req.body

            const order = await orderModel.findById(id)
            if (!order) {
                return httpError(next, new Error(responseMessage.ERROR.NOT_FOUND('Order')), req, 404)
            }

            if (trackingNumber) {
                order.trackingDetails.trackingNumber = trackingNumber
                order.trackingDetails.shippedAt = new Date()
                order.status = EOrderStatus.SHIPPED
            }

            if (carrier) {
                order.trackingDetails.carrier = carrier
            }

            if (estimatedDeliveryDate) {
                order.estimatedDeliveryDate = new Date(estimatedDeliveryDate)
            }

            await order.save()

            httpResponse(req, res, 200, responseMessage.UPDATED, {
                orderId: order._id,
                trackingDetails: order.trackingDetails,
                estimatedDeliveryDate: order.estimatedDeliveryDate
            })

        } catch (err) {
            httpError(next, err, req, 500)
        }
    },

    cancelOrder: async (req, res, next) => {
        try {
            const { id } = req.params
            const { reason, processRefund } = req.body

            const order = await orderModel.findById(id)
            if (!order) {
                return httpError(next, new Error(responseMessage.ERROR.NOT_FOUND('Order')), req, 404)
            }

            if (!order.canBeCancelled) {
                return httpError(next, new Error(responseMessage.COMMON.ACTION_NOT_ALLOWED), req, 400)
            }

            order.cancelOrder(reason, 'admin')

            // COD advance: refundable only if cancelled before shipment
            const codPostShipment = order.payment?.method === EPaymentMethod.COD && !!order.trackingDetails?.shippedAt
            if (processRefund && order.isPaid && !codPostShipment) {
                order.cancellation.refundStatus = 'pending'
            }

            await order.save()

            for (const item of order.items) {
                const product = await productModel.findById(item.product)
                const variant = product.variants.id(item.variant.variantId)
                variant.stock += item.quantity
                await product.save()
            }

            httpResponse(req, res, 200, responseMessage.UPDATED, {
                orderId: order._id,
                status: order.status,
                cancellation: order.cancellation
            })

        } catch (err) {
            httpError(next, err, req, 500)
        }
    },

    processRefund: async (req, res, next) => {
        try {
            const { id } = req.params
            const { refundAmount, reason, refundId } = req.body

            const order = await orderModel.findById(id)
            if (!order) {
                return httpError(next, new Error(responseMessage.ERROR.NOT_FOUND('Order')), req, 404)
            }

            if (!order.isPaid) {
                return httpError(next, new Error(responseMessage.COMMON.ACTION_NOT_ALLOWED), req, 400)
            }

            // COD advance is forfeited once shipped — block refund if order was shipped
            if (order.payment?.method === EPaymentMethod.COD && order.trackingDetails?.shippedAt) {
                return httpError(next, new Error('COD advance is non-refundable after shipment'), req, 400)
            }

            const finalRefundAmount = refundAmount || order.pricing.total

            order.payment.refundDetails = {
                refundId: refundId || `ref_${Date.now()}`,
                refundAmount: finalRefundAmount,
                refundedAt: new Date(),
                reason: reason
            }

            if (finalRefundAmount >= order.pricing.total) {
                order.payment.status = EPaymentStatus.REFUNDED
                order.status = EOrderStatus.REFUNDED
            } else {
                order.payment.status = EPaymentStatus.PARTIAL_REFUND
            }

            if (order.cancellation) {
                order.cancellation.refundStatus = 'processed'
            }

            await order.save()

            httpResponse(req, res, 200, responseMessage.UPDATED, {
                orderId: order._id,
                refundDetails: order.payment.refundDetails,
                paymentStatus: order.payment.status
            })

        } catch (err) {
            httpError(next, err, req, 500)
        }
    },

    bulkUpdateOrders: async (req, res, next) => {
        try {
            const { orderIds, updates } = req.body

            const result = await orderModel.updateMany(
                { _id: { $in: orderIds } },
                { $set: updates }
            )

            httpResponse(req, res, 200, responseMessage.UPDATED, {
                modified: result.modifiedCount,
                matched: result.matchedCount
            })

        } catch (err) {
            httpError(next, err, req, 500)
        }
    },

    getOrderAnalytics: async (req, res, next) => {
        try {
            const { startDate, endDate } = req.query
            
            const dateFilter = {}
            if (startDate || endDate) {
                dateFilter.createdAt = {}
                if (startDate) dateFilter.createdAt.$gte = new Date(startDate)
                if (endDate) dateFilter.createdAt.$lte = new Date(endDate)
            }

            const [
                totalOrders,
                pendingOrders,
                confirmedOrders,
                shippedOrders,
                deliveredOrders,
                cancelledOrders,
                totalRevenue,
                subscriptionOrders,
                oneTimeOrders,
                paymentStats,
                topProducts,
                dailyStats
            ] = await Promise.all([
                orderModel.countDocuments(dateFilter),
                orderModel.countDocuments({ ...dateFilter, status: EOrderStatus.PENDING }),
                orderModel.countDocuments({ ...dateFilter, status: EOrderStatus.CONFIRMED }),
                orderModel.countDocuments({ ...dateFilter, status: EOrderStatus.SHIPPED }),
                orderModel.countDocuments({ ...dateFilter, status: EOrderStatus.DELIVERED }),
                orderModel.countDocuments({ ...dateFilter, status: EOrderStatus.CANCELLED }),
                
                orderModel.aggregate([
                    { $match: { ...dateFilter, 'payment.status': EPaymentStatus.SUCCESS } },
                    { $group: { _id: null, total: { $sum: '$pricing.total' } } }
                ]),
                
                orderModel.countDocuments({ ...dateFilter, type: 'subscription' }),
                orderModel.countDocuments({ ...dateFilter, type: 'one_time' }),
                
                orderModel.aggregate([
                    { $match: dateFilter },
                    { $group: { _id: '$payment.status', count: { $sum: 1 } } }
                ]),
                
                orderModel.aggregate([
                    { $match: dateFilter },
                    { $unwind: '$items' },
                    { $group: { _id: '$items.product', count: { $sum: '$items.quantity' } } },
                    { $sort: { count: -1 } },
                    { $limit: 10 },
                    { $lookup: { from: 'products', localField: '_id', foreignField: '_id', as: 'product' } },
                    { $unwind: '$product' },
                    { $project: { productName: '$product.name', quantity: '$count' } }
                ]),
                
                orderModel.aggregate([
                    { $match: dateFilter },
                    { $group: {
                        _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
                        orders: { $sum: 1 },
                        revenue: { $sum: { $cond: [{ $eq: ['$payment.status', 'success'] }, '$pricing.total', 0] } }
                    }},
                    { $sort: { _id: 1 } }
                ])
            ])

            const analytics = {
                orderSummary: {
                    total: totalOrders,
                    pending: pendingOrders,
                    confirmed: confirmedOrders,
                    shipped: shippedOrders,
                    delivered: deliveredOrders,
                    cancelled: cancelledOrders
                },
                revenue: {
                    total: totalRevenue[0]?.total || 0,
                    averageOrderValue: totalOrders > 0 ? (totalRevenue[0]?.total || 0) / totalOrders : 0
                },
                orderTypes: {
                    subscription: subscriptionOrders,
                    oneTime: oneTimeOrders
                },
                paymentStatus: paymentStats,
                topProducts: topProducts,
                dailyStats: dailyStats.slice(-30)
            }

            httpResponse(req, res, 200, responseMessage.ADMIN.ANALYTICS_GENERATED, analytics)

        } catch (err) {
            httpError(next, err, req, 500)
        }
    },

    getAllSubscriptions: async (req, res, next) => {
        try {
            const { 
                page = 1, 
                limit = 20, 
                status, 
                search,
                sortBy = 'createdAt',
                sortOrder = 'desc'
            } = req.query

            const filter = { type: 'subscription' }
            
            if (status === 'active') {
                filter['subscription.isActive'] = true
            } else if (status === 'paused') {
                filter['subscription.isActive'] = false
            }
            
            if (search) {
                filter.$or = [
                    { orderNumber: { $regex: search, $options: 'i' } },
                    { 'shippingAddress.contactName': { $regex: search, $options: 'i' } }
                ]
            }

            const skip = (Number(page) - 1) * Number(limit)
            const sortObj = { [sortBy]: sortOrder === 'desc' ? -1 : 1 }

            const subscriptions = await orderModel
                .find(filter)
                .sort(sortObj)
                .skip(skip)
                .limit(Number(limit))
                .populate('user', 'firstName lastName email phoneNumber')
                .populate('items.product', 'name slug images')

            const total = await orderModel.countDocuments(filter)

            httpResponse(req, res, 200, responseMessage.SUCCESS, {
                subscriptions,
                pagination: {
                    current: Number(page),
                    total: Math.ceil(total / Number(limit)),
                    count: subscriptions.length,
                    totalItems: total
                }
            })

        } catch (err) {
            httpError(next, err, req, 500)
        }
    },

    getDueSubscriptions: async (req, res, next) => {
        try {
            const { date } = req.query
            const checkDate = date ? new Date(date) : new Date()

            const dueSubscriptions = await orderModel
                .getSubscriptionsDueForDelivery(checkDate)
                .populate('user', 'firstName lastName email phoneNumber')
                .populate('items.product', 'name slug variants')

            httpResponse(req, res, 200, responseMessage.SUCCESS, {
                dueSubscriptions,
                count: dueSubscriptions.length,
                checkDate
            })

        } catch (err) {
            httpError(next, err, req, 500)
        }
    },

    createSubscriptionDelivery: async (req, res, next) => {
        try {
            const { subscriptionId } = req.params

            const subscription = await orderModel
                .findOne({ _id: subscriptionId, type: 'subscription' })
                .populate('user')
                .populate('items.product')

            if (!subscription) {
                return httpError(next, new Error(responseMessage.ERROR.NOT_FOUND('Subscription')), req, 404)
            }

            if (!subscription.subscription.isActive) {
                return httpError(next, new Error(responseMessage.COMMON.ACTION_NOT_ALLOWED), req, 400)
            }

            for (const item of subscription.items) {
                const product = await productModel.findById(item.product._id)
                const variant = product.variants.id(item.variant.variantId)
                
                if (variant.stock < item.quantity) {
                    return httpError(next, new Error(responseMessage.PRODUCT.INSUFFICIENT_STOCK), req, 400)
                }
            }

            const newDeliveryData = {
                user: subscription.user._id,
                type: 'subscription',
                items: subscription.items.map(item => ({
                    product: item.product._id,
                    variant: item.variant,
                    quantity: item.quantity,
                    price: item.price,
                    productSnapshot: item.productSnapshot
                })),
                pricing: {
                    subtotal: subscription.pricing.subtotal,
                    subscriptionDiscount: subscription.pricing.subscriptionDiscount,
                    shippingCharges: subscription.pricing.shippingCharges,
                    taxes: subscription.pricing.taxes,
                    total: subscription.pricing.total - (subscription.pricing.couponDiscount || 0),
                    currency: subscription.pricing.currency
                },
                shippingAddress: subscription.shippingAddress,
                payment: {
                    method: subscription.payment.method,
                    status: EPaymentStatus.SUCCESS
                },
                status: EOrderStatus.CONFIRMED,
                subscription: {
                    interval: subscription.subscription.interval,
                    discount: subscription.subscription.discount,
                    isActive: true,
                    deliveryCount: 0
                }
            }

            const newDelivery = new orderModel(newDeliveryData)
            await newDelivery.save()

            for (const item of subscription.items) {
                const product = await productModel.findById(item.product._id)
                const variant = product.variants.id(item.variant.variantId)
                variant.stock -= item.quantity
                await product.save()
            }

            subscription.subscription.deliveryCount += 1
            subscription.subscription.nextDeliveryDate = subscription.calculateNextDeliveryDate()
            await subscription.save()

            httpResponse(req, res, 201, responseMessage.CREATED, {
                newDelivery: {
                    id: newDelivery._id,
                    orderNumber: newDelivery.orderNumber,
                    total: newDelivery.pricing.total
                },
                originalSubscription: {
                    id: subscription._id,
                    nextDeliveryDate: subscription.subscription.nextDeliveryDate,
                    deliveryCount: subscription.subscription.deliveryCount
                }
            })

        } catch (err) {
            httpError(next, err, req, 500)
        }
    }
}