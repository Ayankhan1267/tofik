import mongoose from 'mongoose'
import { ESessionStatus } from '../constant/application.js'

const sessionSchema = new mongoose.Schema({
    consultation: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Consultation',
        required: true
    },
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    specialist: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Specialist',
        required: true
    },
    sessionToken: {
        type: String,
        unique: true,
        required: true
    },
    sessionUrl: {
        type: String,
        required: true
    },
    scheduledStartTime: {
        type: Date,
        required: true
    },
    actualStartTime: {
        type: Date
    },
    actualEndTime: {
        type: Date
    },
    duration: {
        type: Number,
        default: 0
    },
    status: {
        type: String,
        enum: Object.values(ESessionStatus),
        default: ESessionStatus.SCHEDULED
    },
    userJoinedAt: {
        type: Date
    },
    specialistJoinedAt: {
        type: Date
    },
    userLeftAt: {
        type: Date
    },
    specialistLeftAt: {
        type: Date
    },
    sessionAmount: {
        type: Number,
        default: 0
    },
    specialistEarning: {
        type: Number,
        default: 0
    },
    platformFee: {
        type: Number,
        default: 0
    },
    paymentReceived: {
        type: Boolean,
        default: false
    },
    paymentReceivedAt: {
        type: Date
    },
    paymentMethod: {
        type: String,
        enum: ['cash', 'upi', 'bank_transfer', 'razorpay', 'other'],
        trim: true
    },
    paymentNotes: {
        type: String,
        trim: true
    },
    notes: {
        type: String,
        trim: true
    },
    cancelledAt: {
        type: Date
    },
    cancellationReason: {
        type: String,
        trim: true
    }
}, {
    timestamps: true
})

sessionSchema.index({ consultation: 1 })
sessionSchema.index({ user: 1 })
sessionSchema.index({ specialist: 1 })
sessionSchema.index({ status: 1 })
sessionSchema.index({ scheduledStartTime: 1 })

sessionSchema.pre('save', function(next) {
    if (this.actualStartTime && this.actualEndTime) {
        const durationMs = this.actualEndTime - this.actualStartTime
        this.duration = Math.floor(durationMs / 1000 / 60)
    }
    next()
})

sessionSchema.methods.startSession = function() {
    this.status = ESessionStatus.IN_PROGRESS
    this.actualStartTime = new Date()
}

sessionSchema.methods.endSession = function() {
    this.status = ESessionStatus.COMPLETED
    this.actualEndTime = new Date()

    if (this.actualStartTime && this.actualEndTime) {
        const durationMs = this.actualEndTime - this.actualStartTime
        this.duration = Math.floor(durationMs / 1000 / 60)
    }
}

sessionSchema.methods.cancelSession = function(reason) {
    this.status = ESessionStatus.CANCELLED
    this.cancellationReason = reason
    this.cancelledAt = new Date()
}

sessionSchema.methods.markNoShow = function() {
    this.status = ESessionStatus.NO_SHOW
}

sessionSchema.methods.userJoin = function() {
    this.userJoinedAt = new Date()
}

sessionSchema.methods.specialistJoin = function() {
    this.specialistJoinedAt = new Date()
}

sessionSchema.methods.userLeave = function() {
    this.userLeftAt = new Date()
}

sessionSchema.methods.specialistLeave = function() {
    this.specialistLeftAt = new Date()
}

sessionSchema.methods.calculateEarnings = function(commissionPercentage) {
    if (this.sessionAmount > 0) {
        this.platformFee = (this.sessionAmount * commissionPercentage) / 100
        this.specialistEarning = this.sessionAmount - this.platformFee
    }
}

export default mongoose.model('Session', sessionSchema)
