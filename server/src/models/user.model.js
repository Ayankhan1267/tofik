import mongoose from 'mongoose'
import { EApplicationEnvironment, EUserRole } from '../constant/application.js'
import config from '../config/config.js'

const addressSchema = new mongoose.Schema({
    type: {
        type: String,
        enum: ['home', 'work', 'other'],
        default: 'home'
    },
    street: {
        type: String,
        trim: true
    },
    city: {
        type: String,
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
    landmark: {
        type: String,
        trim: true
    },
    isDefault: {
        type: Boolean,
        default: false
    }
}, {
    timestamps: true
})

const notificationPreferencesSchema = new mongoose.Schema({
    skinRoutineReminders: { type: Boolean, default: true },
    orderUpdates: { type: Boolean, default: true },
    appointmentReminders: { type: Boolean, default: true },
    productRecommendations: { type: Boolean, default: false },
    cartReminders: { type: Boolean, default: false },
    promotionalOffers: { type: Boolean, default: false },
}, { _id: false })

const otpSchema = new mongoose.Schema({
    code: {
        type: String,
        required: true
    },
    expiresAt: {
        type: Date,
        required: true,
        default: () => new Date(Date.now() + 10 * 60 * 1000) // 10 minutes from now
    },
    isVerified: {
        type: Boolean,
        default: false
    },
    attempts: {
        type: Number,
        default: 0,
        max: 3
    }
}, {
    _id: false
})

const userSchema = new mongoose.Schema({

    phoneNumber: {
        type: String,
        required: true,
        unique: true,
        trim: true,
        match: [/^\+?[1-9]\d{1,14}$/, 'Please enter a valid phone number']
    },
    isPhoneVerified: {
        type: Boolean,
        default: false
    },

    firstName: {
        type: String,
        trim: true,
        maxlength: [50, 'First name cannot exceed 50 characters'],
        default: ''
    },
    lastName: {
        type: String,
        trim: true,
        maxlength: [50, 'Last name cannot exceed 50 characters'],
        default: ''
    },
    email: {
        type: String,
        trim: true,
        lowercase: true,
        match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please enter a valid email'],
        sparse: true,
        default: undefined,
        unique: true
    },
    isEmailVerified: {
        type: Boolean,
        default: false
    },
    image: {
        type: String,
        trim: true,
        default: null
    },
    role: {
        type: String,
        enum: Object.values(EUserRole),
        default: EUserRole.USER
    },

    addresses: [addressSchema],

    notificationPreferences: {
        type: notificationPreferencesSchema,
        default: () => ({})
    },

    otp: otpSchema,


    isActive: {
        type: Boolean,
        default: true
    },
    isDeleted: {
        type: Boolean,
        default: false
    },

    lastLoginAt: {
        type: Date
    },
    loginCount: {
        type: Number,
        default: 0
    }
}, {
    timestamps: true,
    toJSON: {
        transform: function (doc, ret) {
            delete ret.otp
            delete ret.refreshTokens
            delete ret.__v
            return ret
        }
    },
    toObject: {
        transform: function (doc, ret) {
            delete ret.otp
            delete ret.refreshTokens
            delete ret.__v
            return ret
        }
    }
})


userSchema.index({ createdAt: -1 })
userSchema.index({ 'addresses.pincode': 1 })

userSchema.pre('save', function (next) {
    if (this.addresses && this.addresses.length > 0) {
        const defaultAddresses = this.addresses.filter(addr => addr.isDefault)
        if (defaultAddresses.length > 1) {

            this.addresses.forEach((addr, index) => {
                if (index > 0 && addr.isDefault) {
                    addr.isDefault = false
                }
            })
        }
    }
    next()
})

userSchema.methods.generateOTP = function () {
    const otp = config.env !== EApplicationEnvironment.PRODUCTION ? "000000" : Math.floor(100000 + Math.random() * 900000).toString()
    this.otp = {
        code: otp,
        expiresAt: new Date(Date.now() + 10 * 60 * 1000),
        isVerified: false,
        attempts: 0
    }
    return otp
}

userSchema.methods.verifyOTP = function (inputOtp) {
    if (!this.otp || !this.otp.code) {
        return { success: false, message: 'No OTP found' }
    }

    if (this.otp.expiresAt < new Date()) {
        return { success: false, message: 'OTP has expired' }
    }

    if (this.otp.attempts >= 3) {
        return { success: false, message: 'Maximum OTP attempts exceeded' }
    }

    this.otp.attempts += 1

    if (this.otp.code === inputOtp) {
        this.otp.isVerified = true
        this.isPhoneVerified = true
        return { success: true, message: 'OTP verified successfully' }
    }

    return { success: false, message: 'Invalid OTP' }
}


userSchema.methods.addAddress = function (addressData) {
    if (this.addresses.length === 0 || addressData.isDefault) {
        this.addresses.forEach(addr => {
            addr.isDefault = false
        })
        addressData.isDefault = true
    }

    this.addresses.push(addressData)
}

userSchema.methods.updateLoginInfo = function () {
    this.lastLoginAt = new Date()
    this.loginCount += 1
}

userSchema.methods.getFullName = function () {
    return `${this.firstName || ''} ${this.lastName || ''}`.trim()
}

userSchema.methods.getDefaultAddress = function () {
    return this.addresses.find(addr => addr.isDefault) || this.addresses[0]
}

userSchema.methods.hasPermission = function (permission) {
    return this.permissions.includes(permission) || this.role === 'admin'
}

userSchema.methods.hasAnyPermission = function (permissionList) {
    if (this.role === 'admin') return true
    return permissionList.some(permission => this.permissions.includes(permission))
}

userSchema.methods.isAdminUser = function () {
    const adminRoles = [
        'admin', 'site-admin', 'catalog-manager', 'content-manager',
        'marketing-manager', 'orders-support', 'finance', 'inventory-ops', 'external-auditor'
    ]
    return adminRoles.includes(this.role)
}


export default mongoose.model('User', userSchema)
