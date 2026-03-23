import mongoose from 'mongoose'

const couponSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true,
        index: true
    },
    code: {
        type: String,
        required: true,
        unique: true,
        uppercase: true,
        trim: true,
        index: true
    },
    discount: {
        type: Number,
        required: true,
        min: 0
    },
    discountType: {
        type: String,
        enum: ['percentage', 'fixed'],
        required: true,
        default: 'percentage'
    },
    minimumAmount: {
        type: Number,
        default: 0,
        min: 0
    },
    maximumDiscount: {
        type: Number,
        min: 0
    },
    startDate: {
        type: Date,
        required: true,
        default: Date.now
    },
    expiryDate: {
        type: Date,
        required: true
    },
    usageLimit: {
        type: Number,
        default: null 
    },
    usedCount: {
        type: Number,
        default: 0,
        min: 0
    },
    isActive: {
        type: Boolean,
        default: true
    },
    isVisible: {
        type: Boolean,
        default: true
    },
    applicableProducts: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Product'
    }],
    excludedProducts: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Product'
    }],
    userRestrictions: {
        newUsersOnly: {
            type: Boolean,
            default: false
        },
        specificUsers: [{
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User'
        }]
    },
    description: {
        type: String,
        trim: true
    }
}, { 
    timestamps: true, 
    toJSON: { virtuals: true }, 
    toObject: { virtuals: true } 
})

couponSchema.virtual('isExpired').get(function() {
    return new Date() > this.expiryDate
})

couponSchema.virtual('isValid').get(function() {
    return this.isActive && !this.isExpired && 
           (this.usageLimit === null || this.usedCount < this.usageLimit)
})

couponSchema.virtual('remainingUses').get(function() {
    if (this.usageLimit === null) return 'Unlimited'
    return Math.max(0, this.usageLimit - this.usedCount)
})

couponSchema.index({ code: 1, isActive: 1 })
couponSchema.index({ expiryDate: 1 })
couponSchema.index({ startDate: 1, expiryDate: 1 })

couponSchema.pre('save', function(next) {
    if (this.expiryDate <= this.startDate) {
        return next(new Error('Expiry date must be after start date'))
    }
    next()
})

couponSchema.methods.canBeUsed = function() {
    return this.isValid && new Date() >= this.startDate
}

couponSchema.methods.calculateDiscount = function(amount) {
    if (!this.canBeUsed() || amount < this.minimumAmount) {
        return 0
    }
    
    let discountAmount = 0
    
    if (this.discountType === 'percentage') {
        discountAmount = (amount * this.discount) / 100
        if (this.maximumDiscount && discountAmount > this.maximumDiscount) {
            discountAmount = this.maximumDiscount
        }
    } else {
        discountAmount = this.discount
    }
    
    return Math.min(discountAmount, amount)
}



export default mongoose.model('Coupon', couponSchema)
