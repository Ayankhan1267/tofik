import responseMessage from '../../constant/responseMessage.js'
import httpError from '../../util/httpError.js'
import httpResponse from '../../util/httpResponse.js'
import orderModel from '../../models/order.model.js'
import productModel from '../../models/product.model.js'
import couponModel from '../../models/coupon.model.js'
import userModel from '../../models/user.model.js'
import { EOrderStatus, EPaymentStatus, EPaymentMethod } from '../../constant/application.js'
import { razorpayService } from '../../config/initRazorpay.js'
import shiprocket from '../../service/shiprocket.js'

export default {
    self: (req, res, next) => {
        try {
            httpResponse(req, res, 200, responseMessage.SERVICE('Order Service'))
        } catch (err) {
            httpError(next, err, req, 500)
        }
    },

    createOrder: async (req, res, next) => {
        try {
            const { items, type, subscription, shippingAddress, couponCode, paymentMethod, notes } = req.body
            const userId = req.authenticatedUser._id

            let subtotal = 0
            let subscriptionDiscount = 0
            let processedItems = []

            for (const item of items) {
                const product = await productModel.findById(item.productId)
                if (!product) {
                    return httpError(next, new Error(responseMessage.PRODUCT.NOT_FOUND), req, 404)
                }

                const variant = product.variants.id(item.variantId)
                if (!variant) {
                    return httpError(next, new Error(responseMessage.PRODUCT.VARIANT_NOT_FOUND), req, 404)
                }

                if (variant.stock < item.quantity) {
                    return httpError(next, new Error(responseMessage.PRODUCT.INSUFFICIENT_STOCK), req, 400)
                }

                const originalPrice = variant.price.original * item.quantity
                const discountedPrice = (variant.price.discounted || variant.price.original) * item.quantity

                let finalPrice = discountedPrice
                let itemSubscriptionDiscount = 0

                if (type === 'subscription' && product.subscription.available) {
                    itemSubscriptionDiscount = (discountedPrice * product.subscription.discount) / 100
                    finalPrice = discountedPrice - itemSubscriptionDiscount
                    subscriptionDiscount += itemSubscriptionDiscount
                }

                subtotal += discountedPrice

                processedItems.push({
                    product: product._id,
                    variant: {
                        variantId: variant._id,
                        size: variant.size,
                        sku: variant.sku
                    },
                    quantity: item.quantity,
                    price: {
                        original: variant.price.original,
                        discounted: variant.price.discounted,
                        final: finalPrice / item.quantity
                    },
                    productSnapshot: {
                        name: product.name,
                        slug: product.slug,
                        description: product.description.short,
                        image: product.images.find((img) => img.isPrimary)?.url || product.images[0]?.url,
                        category: product.category
                    }
                })
            }

            const user = await userModel.findById(userId)
            let shippingAddressData

            if (shippingAddress.useExisting && shippingAddress.addressId) {
                const userAddress = user.addresses.id(shippingAddress.addressId)
                if (!userAddress) {
                    return httpError(next, new Error(responseMessage.ERROR.NOT_FOUND('Address')), req, 404)
                }
                shippingAddressData = orderModel.createShippingAddressFromUserAddress(userAddress, user, shippingAddress.additionalInfo)
            } else {
                shippingAddressData = shippingAddress
            }

            let couponDiscount = 0
            let couponUsed = null

            if (couponCode) {
                const coupon = await couponModel.findOne({ code: couponCode.toUpperCase(), isActive: true })
                if (!coupon || !coupon.canBeUsed()) {
                    return httpError(next, new Error(responseMessage.ERROR.NOT_FOUND('Valid coupon')), req, 400)
                }

                const productIds = processedItems.map((item) => item.product.toString())
                const orderAmount = subtotal - subscriptionDiscount

                if (coupon.userRestrictions?.newUsersOnly) {
                    const userOrderCount = await orderModel.countDocuments({ user: userId })
                    if (userOrderCount > 0) {
                        return httpError(next, new Error(responseMessage.COMMON.ACTION_NOT_ALLOWED), req, 400)
                    }
                }

                if (coupon.applicableProducts?.length > 0) {
                    const hasApplicableProduct = productIds.some((productId) =>
                        coupon.applicableProducts.some((product) => product.toString() === productId)
                    )
                    if (!hasApplicableProduct) {
                        return httpError(next, new Error(responseMessage.COMMON.ACTION_NOT_ALLOWED), req, 400)
                    }
                }

                couponDiscount = coupon.calculateDiscount(orderAmount)
                couponUsed = {
                    coupon: coupon._id,
                    code: coupon.code,
                    discountAmount: couponDiscount,
                    discountType: coupon.discountType
                }
            }

            const shippingCharges = subtotal >= 400 ? 0 : 50
            const total = subtotal - subscriptionDiscount - couponDiscount + shippingCharges

            const orderData = {
                user: userId,
                type,
                items: processedItems,
                pricing: {
                    subtotal,
                    subscriptionDiscount,
                    couponDiscount,
                    shippingCharges,
                    taxes: 0,
                    total
                },
                shippingAddress: shippingAddressData,
                payment: {
                    method: paymentMethod || EPaymentMethod.RAZORPAY,
                    status: EPaymentStatus.PENDING
                },
                status: EOrderStatus.PENDING
            }

            if (couponUsed) {
                orderData.couponUsed = couponUsed
            }

            if (type === 'subscription') {
                orderData.subscription = {
                    interval: subscription.interval,
                    discount: subscription.discount || 0
                }
            }

            if (notes?.customer) {
                orderData.notes = { customer: notes.customer }
            }

            const order = new orderModel(orderData)
            await order.save()

            // Helper function to prepare shiprocket order data
            const prepareShiprocketData = async (order, user) => {
                let totalWeight = 0
                let maxLength = 0
                let maxWidth = 0
                let maxHeight = 0

                for (const item of order.items) {
                    const product = await productModel.findById(item.product)
                    if (!product) {
                        throw new Error(responseMessage.PRODUCT.NOT_FOUND)
                    }
                    const variant = product.variants.id(item?.variant.variantId)
                    totalWeight += (product.shipping.weight / 1000 || 0.1) * item.quantity
                    if (product.shipping.dimensions) {
                        maxLength = Math.max(maxLength, product.shipping.dimensions.length || 10)
                        maxWidth = Math.max(maxWidth, product.shipping.dimensions.width || 10)
                        maxHeight = Math.max(maxHeight, product.shipping.dimensions.height || 10)
                    }
                }

                let billingPhone = order.shippingAddress.contactPhone
                if (billingPhone.startsWith('+91')) {
                    billingPhone = billingPhone.replace('+91', '')
                } else if (billingPhone.startsWith('+')) {
                    console.warn(`Non-Indian phone number detected: ${billingPhone}`)
                }

                return {
                    order_id: order.orderNumber,
                    order_date: order.createdAt.toISOString().split('.')[0],
                    billing_customer_name: order.shippingAddress.contactName,
                    billing_last_name: '',
                    billing_address: order.shippingAddress.street,
                    billing_city: order.shippingAddress.city,
                    billing_state: order.shippingAddress.state,
                    billing_pincode: order.shippingAddress.pincode,
                    billing_country: order.shippingAddress.country,
                    billing_phone: billingPhone,
                    billing_email: user.email,
                    shipping_is_billing: true,
                    order_items: order.items.map((item) => ({
                        name: item.productSnapshot.name,
                        sku: item.variant.sku,
                        units: item.quantity,
                        selling_price: item.price.final,
                        discount: 0,
                        tax: 0,
                        hsn: item.product.hsn || 420222
                    })),
                    payment_method: order.payment.method === EPaymentMethod.COD ? 'COD' : 'Prepaid',
                    shipping_charges: order.pricing.shippingCharges || 0,
                    giftwrap_charges: 0,
                    transaction_charges: 0,
                    total_discount: order.pricing.couponDiscount || 0,
                    sub_total: order.pricing.subtotal,
                    length: maxLength,
                    breadth: maxWidth,
                    height: maxHeight,
                    weight: totalWeight
                }
            }

            if (paymentMethod === EPaymentMethod.COD) {
                try {
                    const shiprocketOrderData = await prepareShiprocketData(order, user)
                    const token = await shiprocket.getToken()
                    const shiprocketResponse = await shiprocket.createOrder(shiprocketOrderData, token)

                    const {
                        order_id,
                        channel_order_id,
                        shipment_id,
                        status,
                        status_code,
                        onboarding_completed_now,
                        awb_code,
                        courier_company_id,
                        courier_name
                    } = shiprocketResponse

                    order.status = EOrderStatus.PROCESSING
                    order.trackingDetails = {
                        order_id,
                        channel_order_id,
                        shipment_id,
                        status,
                        status_code,
                        onboarding_completed_now,
                        awb_code,
                        courier_company_id,
                        courier_name,
                        shippedAt: new Date()
                    }

                    // Deduct stock for COD orders after successful shiprocket order creation
                    for (const item of order.items) {
                        const product = await productModel.findById(item.product)
                        if (product) {
                            const variant = product.variants.id(item.variant.variantId)
                            if (variant) {
                                variant.stock -= item.quantity
                                await product.save()
                            }
                        }
                    }

                    // Update coupon usage count
                    if (order.couponUsed) {
                        await couponModel.findByIdAndUpdate(order.couponUsed.coupon, { $inc: { usedCount: 1 } })
                    }

                    await order.save()
                } catch (shiprocketError) {
                    console.error('Shiprocket order creation failed for COD:', shiprocketError)
                    // Continue with order creation even if shiprocket fails
                }
            } else {
                const shiprocketOrderData = await prepareShiprocketData(order, user)
                order.pendingShiprocketData = shiprocketOrderData
                await order.save()
            }

            if (paymentMethod === EPaymentMethod.RAZORPAY || !paymentMethod) {
                const orderResult = await razorpayService.createOrder({
                    amount: total,
                    currency: 'INR',
                    receipt: `receipt_${new Date().getTime()}`,
                    notes: {
                        userId: userId.toString(),
                        orderId: order._id.toString(),
                        orderNumber: order.orderNumber
                    }
                })


                if (!orderResult.success) {
                    console.error('Razorpay order creation failed:', orderResult.error)
                    return httpError(next, new Error(`Razorpay order creation failed: ${orderResult.error}`), req, 500)
                }

                order.payment.razorpay.orderId = orderResult.order.id
                await order.save()

                httpResponse(req, res, 201, responseMessage.CREATED, {
                    order: {
                        id: order._id,
                        orderNumber: order.orderNumber,
                        total: order.pricing.total,
                        currency: order.pricing.currency
                    },
                    razorpayOrder: orderResult
                })
            } else {
                httpResponse(req, res, 201, responseMessage.CREATED, order)
            }
        } catch (err) {
            httpError(next, err, req, 500)
        }
    },

    verifyPayment: async (req, res, next) => {
        try {
            const { orderId, razorpayPaymentId, razorpaySignature } = req.body

            const order = await orderModel.findById(orderId)
            if (!order) {
                return httpError(next, new Error(responseMessage.ERROR.NOT_FOUND('Order')), req, 404)
            }

            const verificationResult = razorpayService.verifyPaymentSignature({
                razorpayOrderId: order.payment.razorpay.orderId,
                razorpayPaymentId: razorpayPaymentId,
                razorpaySignature: razorpaySignature
            })

            if (!verificationResult.success || !verificationResult.valid) {
                return httpError(next, new Error(responseMessage.AUTH.INVALID_TOKEN), req, 400)
            }

            order.updatePaymentStatus(EPaymentStatus.SUCCESS, {
                razorpay: {
                    orderId: order.payment.razorpay.orderId,
                    paymentId: razorpayPaymentId,
                    signature: razorpaySignature
                }
            })

            order.status = EOrderStatus.CONFIRMED

            // Create shiprocket order for online payments after successful payment
            if (order.pendingShiprocketData) {
                try {
                    const token = await shiprocket.getToken()
                    const shiprocketResponse = await shiprocket.createOrder(order.pendingShiprocketData, token)

                    const {
                        order_id,
                        channel_order_id,
                        shipment_id,
                        status,
                        status_code,
                        onboarding_completed_now,
                        awb_code,
                        courier_company_id,
                        courier_name
                    } = shiprocketResponse

                    order.status = EOrderStatus.PROCESSING
                    order.trackingDetails = {
                        order_id,
                        channel_order_id,
                        shipment_id,
                        status,
                        status_code,
                        onboarding_completed_now,
                        awb_code,
                        courier_company_id,
                        courier_name,
                        shippedAt: new Date()
                    }

                    order.pendingShiprocketData = null
                } catch (shiprocketError) {
                    console.error('Shiprocket order creation failed after payment verification:', shiprocketError)
                    return httpError(next, new Error("Shiprocket order creation failed after payment verification "), req, 400)
                }
            }

            for (const item of order.items) {
                const product = await productModel.findById(item.product)
                const variant = product.variants.id(item.variant.variantId)
                variant.stock -= item.quantity
                await product.save()
            }

            if (order.couponUsed) {
                await couponModel.findByIdAndUpdate(order.couponUsed.coupon, { $inc: { usedCount: 1 } })
            }

            await order.save()

            httpResponse(req, res, 200, responseMessage.UPDATED, {
                orderId: order._id,
                orderNumber: order.orderNumber,
                status: order.status,
                paymentStatus: order.payment.status
            })
        } catch (err) {
            httpError(next, err, req, 500)
        }
    },

    getUserOrders: async (req, res, next) => {
        try {
            const { page = 1, limit = 10, status, type } = req.query
            const userId = req.authenticatedUser._id

            const filter = { user: userId }
            if (status) filter.status = status
            if (type) filter.type = type

            const skip = (Number(page) - 1) * Number(limit)

            const orders = await orderModel
                .find(filter)
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(Number(limit))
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
            const userId = req.authenticatedUser._id

            const order = await orderModel.findOne({ _id: id, user: userId }).populate('items.product', 'name slug images category')

            if (!order) {
                return httpError(next, new Error(responseMessage.ERROR.NOT_FOUND('Order')), req, 404)
            }

            httpResponse(req, res, 200, responseMessage.SUCCESS, order)
        } catch (err) {
            httpError(next, err, req, 500)
        }
    },

    cancelOrder: async (req, res, next) => {
        try {
            const { id } = req.params
            const { reason = '' } = req.body
            const userId = req.authenticatedUser._id

            const order = await orderModel.findOne({ _id: id, user: userId })
            if (!order) {
                return httpError(next, new Error(responseMessage.ERROR.NOT_FOUND('Order')), req, 404)
            }

            if (!order.canBeCancelled) {
                return httpError(next, new Error(responseMessage.COMMON.ACTION_NOT_ALLOWED), req, 400)
            }

            order.cancelOrder(reason, 'customer')

            const token = await shiprocket.getToken()
            const shiprocketResponse = await shiprocket.cancelOrder([order.trackingDetails.order_id], token)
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
                cancellation: order.cancellation,
                shiprocketResponse
            })
        } catch (err) {
            httpError(next, err, req, 500)
        }
    },

    getSubscriptions: async (req, res, next) => {
        try {
            const { page = 1, limit = 10, status } = req.query
            const userId = req.authenticatedUser._id

            const filter = {
                user: userId,
                type: 'subscription'
            }

            if (status === 'active') {
                filter['subscription.isActive'] = true
            } else if (status === 'paused') {
                filter['subscription.isActive'] = false
            }

            const skip = (Number(page) - 1) * Number(limit)

            const subscriptions = await orderModel
                .find(filter)
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(Number(limit))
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

    pauseSubscription: async (req, res, next) => {
        try {
            const { id } = req.params
            const { reason } = req.body
            const userId = req.authenticatedUser._id

            const order = await orderModel.findOne({
                _id: id,
                user: userId,
                type: 'subscription'
            })

            if (!order) {
                return httpError(next, new Error(responseMessage.ERROR.NOT_FOUND('Subscription')), req, 404)
            }

            order.pauseSubscription(reason)
            await order.save()

            httpResponse(req, res, 200, responseMessage.UPDATED, {
                subscriptionId: order._id,
                status: order.subscription.isActive ? 'active' : 'paused',
                pausedAt: order.subscription.pausedAt
            })
        } catch (err) {
            httpError(next, err, req, 500)
        }
    },

    resumeSubscription: async (req, res, next) => {
        try {
            const { id } = req.params
            const userId = req.authenticatedUser._id

            const order = await orderModel.findOne({
                _id: id,
                user: userId,
                type: 'subscription'
            })

            if (!order) {
                return httpError(next, new Error(responseMessage.ERROR.NOT_FOUND('Subscription')), req, 404)
            }

            order.resumeSubscription()
            await order.save()

            httpResponse(req, res, 200, responseMessage.UPDATED, {
                subscriptionId: order._id,
                status: order.subscription.isActive ? 'active' : 'paused',
                nextDeliveryDate: order.subscription.nextDeliveryDate
            })
        } catch (err) {
            httpError(next, err, req, 500)
        }
    },

    trackOrder: async (req, res, next) => {
        try {
            const { orderId } = req.params
            const user = req.authenticatedUser

            const order = await orderModel.findOne({ _id: orderId, user: user._id })
            if (!order) {
                return httpError(next, new Error(responseMessage.ERROR.NOT_FOUND('Order')), req, 404)
            }

            if (!order.trackingDetails?.shipment_id) {
                return httpError(next, new Error('Order has not been shipped yet'), req, 400)
            }

            const token = await shiprocket.getToken()
            const trackingData = await shiprocket.trackShipment(order.trackingDetails.shipment_id, token)

            httpResponse(req, res, 200, responseMessage.SUCCESS, {
                orderId: order._id,
                trackingDetails: trackingData
            })
        } catch (err) {
            httpError(next, err, req, 500)
        }
    }
}
