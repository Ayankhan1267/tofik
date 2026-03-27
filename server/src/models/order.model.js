import mongoose from 'mongoose'
import { EOrderStatus, EPaymentStatus, EPaymentMethod, ESubscriptionInterval, ECurrency } from '../constant/application.js'

const orderItemSchema = new mongoose.Schema({
    product: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Product',
        required: true
    },
    variant: {
        variantId: {
            type: mongoose.Schema.Types.ObjectId,
            required: true
        },
        size: {
            type: String,
            required: true
        },
        sku: {
            type: String,
            required: true
        }
    },
    quantity: {
        type: Number,
        required: true,
        min: 1
    },
    price: {
        original: {
            type: Number,
            required: true
        },
        discounted: {
            type: Number
        },
        final: {
            type: Number,
            required: true
        }
    },
    productSnapshot: {
        name: String,
        slug: String,
        description: String,
        image: String,
        category: String
    }
})

const subscriptionDetailsSchema = new mongoose.Schema({
    interval: {
        type: String,
        enum: Object.values(ESubscriptionInterval),
        required: true
    },
    discount: {
        type: Number,
        min: 0,
        max: 100,
        required: true
    },
    nextDeliveryDate: {
        type: Date,
        required: true
    },
    isActive: {
        type: Boolean,
        default: true
    },
    deliveryCount: {
        type: Number,
        default: 0
    },
    pausedAt: {
        type: Date
    },
    pauseReason: {
        type: String
    },
    modificationHistory: [{
        action: {
            type: String,
            enum: ['pause', 'resume', 'modify_interval', 'modify_products', 'cancel']
        },
        timestamp: {
            type: Date,
            default: Date.now
        },
        reason: String,
        details: mongoose.Schema.Types.Mixed
    }]
}, {
    _id: false
})

const shippingAddressSchema = new mongoose.Schema({
    userAddressId: {
        type: mongoose.Schema.Types.ObjectId
    },
    type: {
        type: String,
        enum: ['home', 'work', 'other'],
        default: 'home'
    },
    street: {
        type: String,
        required: true,
        trim: true
    },
    city: {
        type: String,
        required: true,
        trim: true
    },
    state: {
        type: String,
        required: true,
        trim: true
    },
    pincode: {
        type: String,
        required: true,
        trim: true,
        match: [/^\d{6}$/, 'Please enter a valid 6-digit pincode']
    },
    country: {
        type: String,
        default: 'India',
        trim: true
    },
    contactName: {
        type: String,
        required: true,
        trim: true
    },
    contactPhone: {
        type: String,
        required: true,
        trim: true,
        match: [/^\+?[1-9]\d{1,14}$/, 'Please enter a valid phone number']
    },
    deliveryInstructions: {
        type: String,
        trim: true,
        maxlength: 500
    },
    landmark: {
        type: String,
        trim: true,
        maxlength: 200
    }
}, {
    _id: false
})

const couponUsedSchema = new mongoose.Schema({
    coupon: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Coupon',
        required: true
    },
    code: {
        type: String,
        required: true
    },
    discountAmount: {
        type: Number,
        required: true
    },
    discountType: {
        type: String,
        enum: ['percentage', 'fixed'],
        required: true
    }
}, {
    _id: false
})

const paymentDetailsSchema = new mongoose.Schema({
    method: {
        type: String,
        enum: Object.values(EPaymentMethod),
        required: true
    },
    status: {
        type: String,
        enum: Object.values(EPaymentStatus),
        default: EPaymentStatus.PENDING
    },
    razorpay: {
        orderId: String,
        paymentId: String,
        signature: String
    },
    transactionId: String,
    paidAt: Date,
    failureReason: String,
    refundDetails: {
        refundId: String,
        refundAmount: Number,
        refundedAt: Date,
        reason: String
    }
}, {
    _id: false
})

const orderSchema = new mongoose.Schema({
    orderNumber: {
        type: String,
        unique: true
    },
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    type: {
        type: String,
        enum: ['one_time', 'subscription'],
        required: true
    },
    items: [orderItemSchema],
    subscription: subscriptionDetailsSchema,
    pricing: {
        subtotal: {
            type: Number,
            required: true
        },
        subscriptionDiscount: {
            type: Number,
            default: 0
        },
        couponDiscount: {
            type: Number,
            default: 0
        },
        shippingCharges: {
            type: Number,
            default: 0
        },
        prepaidDiscount: {
            type: Number,
            default: 0
        },
        codAdvancePaid: {
            type: Number,
            default: 0
        },
        taxes: {
            type: Number,
            default: 0
        },
        total: {
            type: Number,
            required: true
        },
        currency: {
            type: String,
            enum: Object.values(ECurrency),
            default: ECurrency.INR
        }
    },
    couponUsed: couponUsedSchema,
    shippingAddress: {
        type: shippingAddressSchema,
        required: true
    },
    shippingMethod: {
        type: String,
        default: 'standard'
    },
    estimatedDeliveryDate: Date,
    actualDeliveryDate: Date,
    trackingDetails: {
        order_id: {
            type: Number,
        },
        channel_order_id: {
            type: String,
        },
        shipment_id: {
            type: Number,
        },
        status: {
            type: String,
            default: "NEW"
        },
        status_code: Number,
        onboarding_completed_now: {
            type: Boolean,
        },
        awb_code: {
            type: String,
        },
        courier_company_id: {
            type: String,
        },
        courier_name: {
            type: String,
        },
        shippedAt: Date,
        deliveredAt: Date
    },
    payment: paymentDetailsSchema,
    status: {
        type: String,
        enum: Object.values(EOrderStatus),
        default: EOrderStatus.PENDING
    },
    source: {
        type: String,
        enum: ['website', 'admin', 'skin-specialist'],
        default: 'website'
    },
    notes: {
        customer: String,
        internal: String
    },
    cancellation: {
        cancelledAt: Date,
        reason: String,
        cancelledBy: {
            type: String,
            enum: ['customer', 'admin', 'system']
        },
        refundStatus: {
            type: String,
            enum: ['pending', 'processed', 'failed', 'not_applicable']
        }
    },
    pendingShiprocketData: {
        type: mongoose.Schema.Types.Mixed,
        default: null
    }
}, {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
})

orderSchema.index({ user: 1, createdAt: -1 })
orderSchema.index({ status: 1 })
orderSchema.index({ type: 1 })
orderSchema.index({ 'payment.status': 1 })
orderSchema.index({ 'subscription.nextDeliveryDate': 1, 'subscription.isActive': 1 })
orderSchema.index({ createdAt: -1 })

orderSchema.virtual('totalSavings').get(function () {
    return (this.pricing.subscriptionDiscount || 0) + (this.pricing.couponDiscount || 0)
})

orderSchema.virtual('isSubscription').get(function () {
    return this.type === 'subscription'
})

orderSchema.virtual('canBeCancelled').get(function () {
    return ['pending', 'confirmed', 'processing'].includes(this.status.toLowerCase())
})

orderSchema.virtual('isPaid').get(function () {
    return this.payment?.status === EPaymentStatus.SUCCESS
})

orderSchema.pre('save', function (next) {
    if (!this.orderNumber) {
        const timestamp = Date.now().toString()
        const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0')
        this.orderNumber = `ORD${timestamp}${random}`
    }

    if (this.type === 'subscription' && this.subscription && !this.subscription.nextDeliveryDate) {
        const intervalDays = {
            [ESubscriptionInterval.WEEKLY]: 7,
            [ESubscriptionInterval.BIWEEKLY]: 14,
            [ESubscriptionInterval.MONTHLY]: 30,
            [ESubscriptionInterval.QUARTERLY]: 90
        }

        const days = intervalDays[this.subscription.interval] || 30
        this.subscription.nextDeliveryDate = new Date(Date.now() + days * 24 * 60 * 60 * 1000)
    }

    next()
})

orderSchema.methods.calculateNextDeliveryDate = function () {
    if (this.type !== 'subscription' || !this.subscription) return null

    const intervalDays = {
        [ESubscriptionInterval.WEEKLY]: 7,
        [ESubscriptionInterval.BIWEEKLY]: 14,
        [ESubscriptionInterval.MONTHLY]: 30,
        [ESubscriptionInterval.QUARTERLY]: 90
    }

    const days = intervalDays[this.subscription.interval] || 30
    const nextDate = new Date(this.subscription.nextDeliveryDate)
    nextDate.setDate(nextDate.getDate() + days)

    return nextDate
}

orderSchema.methods.pauseSubscription = function (reason) {
    if (this.type !== 'subscription') {
        throw new Error('Cannot pause non-subscription order')
    }

    this.subscription.isActive = false
    this.subscription.pausedAt = new Date()
    this.subscription.pauseReason = reason

    this.subscription.modificationHistory.push({
        action: 'pause',
        reason: reason,
        details: { pausedAt: new Date() }
    })
}

orderSchema.methods.resumeSubscription = function () {
    if (this.type !== 'subscription') {
        throw new Error('Cannot resume non-subscription order')
    }

    this.subscription.isActive = true
    this.subscription.pausedAt = null
    this.subscription.pauseReason = null
    this.subscription.nextDeliveryDate = this.calculateNextDeliveryDate()

    this.subscription.modificationHistory.push({
        action: 'resume',
        details: { resumedAt: new Date(), nextDeliveryDate: this.subscription.nextDeliveryDate }
    })
}

orderSchema.methods.updatePaymentStatus = function (status, details = {}) {
    this.payment.status = status

    if (status === EPaymentStatus.SUCCESS) {
        this.payment.paidAt = new Date()
        if (details.razorpay) {
            this.payment.razorpay = details.razorpay
        }
        if (details.transactionId) {
            this.payment.transactionId = details.transactionId
        }
    } else if (status === EPaymentStatus.FAILED) {
        this.payment.failureReason = details.reason
    }
}

orderSchema.methods.cancelOrder = function (reason, cancelledBy = 'customer') {
    if (!this.canBeCancelled) {
        throw new Error('Order cannot be cancelled in current status')
    }

    this.status = EOrderStatus.CANCELLED
    // COD advance: refundable only if cancelled before shipment.
    // Once shipped (shippedAt is set), advance is forfeited even on cancellation or RTO.
    const codPostShipment = this.payment?.method === EPaymentMethod.COD && !!this.trackingDetails?.shippedAt
    this.cancellation = {
        cancelledAt: new Date(),
        reason: reason,
        cancelledBy: cancelledBy,
        refundStatus: (this.isPaid && !codPostShipment) ? 'pending' : 'not_applicable'
    }

    if (this.type === 'subscription') {
        this.subscription.isActive = false
        this.subscription.modificationHistory.push({
            action: 'cancel',
            reason: reason,
            details: { cancelledBy: cancelledBy }
        })
    }
}

orderSchema.statics.getActiveSubscriptions = function () {
    return this.find({
        type: 'subscription',
        'subscription.isActive': true,
        status: { $nin: [EOrderStatus.CANCELLED, EOrderStatus.REFUNDED] }
    })
}

orderSchema.statics.getSubscriptionsDueForDelivery = function (date = new Date()) {
    return this.find({
        type: 'subscription',
        'subscription.isActive': true,
        'subscription.nextDeliveryDate': { $lte: date },
        status: { $nin: [EOrderStatus.CANCELLED, EOrderStatus.REFUNDED] }
    })
}

orderSchema.statics.createShippingAddressFromUserAddress = function (userAddress, user, additionalInfo = {}) {
    return {
        userAddressId: userAddress._id,
        type: userAddress.type,
        street: userAddress.street,
        city: userAddress.city,
        state: userAddress.state,
        pincode: userAddress.pincode,
        country: userAddress.country,
        contactName: additionalInfo.contactName || user.getFullName() || user.firstName,
        contactPhone: additionalInfo.contactPhone || user.phoneNumber,
        deliveryInstructions: additionalInfo.deliveryInstructions,
        landmark: additionalInfo.landmark
    }
}

export default mongoose.model('Order', orderSchema)