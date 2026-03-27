import mongoose from 'mongoose'
import { EConsultationStatus, EPaymentStatus, EPaymentMethod, ECurrency } from '../constant/application.js'

const consultationSchema = new mongoose.Schema({
    consultationNumber: {
        type: String,
        unique: true
    },
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    fullName: {
        type: String,
        required: true,
        trim: true
    },
    lastName: {
        type: String,
        required: false,
        default: '',
        trim: true
    },
    age: {
        type: Number,
        required: true,
        min: 1,
        max: 150
    },
    address: {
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
            trim: true
        },
        pincode: {
            type: String,
            trim: true
        },
        country: {
            type: String,
            default: 'India',
            trim: true
        }
    },
    description: {
        type: String,
        trim: true,
        maxlength: 1000
    },
    scheduledDate: {
        type: Date,
        required: true
    },
    scheduledTime: {
        type: String,
        required: true
    },
    images: [{
        url: {
            type: String,
            required: true
        },
        uploadedAt: {
            type: Date,
            default: Date.now
        }
    }],
    status: {
        type: String,
        enum: Object.values(EConsultationStatus),
        default: EConsultationStatus.PENDING
    },
    payment: {
        amount: {
            type: Number,
            default: 0
        },
        currency: {
            type: String,
            enum: Object.values(ECurrency),
            default: ECurrency.INR
        },
        method: {
            type: String,
            enum: Object.values(EPaymentMethod)
        },
        status: {
            type: String,
            enum: Object.values(EPaymentStatus),
            default: EPaymentStatus.SUCCESS
        },
        razorpay: {
            orderId: String,
            paymentId: String,
            signature: String
        },
        paidAt: {
            type: Date,
            default: Date.now
        }
    },
    assignedSpecialist: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Specialist'
    },
    rejectedBy: [{
        specialist: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Specialist'
        },
        rejectedAt: {
            type: Date,
            default: Date.now
        },
        reason: {
            type: String,
            trim: true
        }
    }],
    acceptedAt: Date,
    completedAt: Date,
    cancelledAt: Date,
    cancellationReason: {
        type: String,
        trim: true
    },
    notes: {
        customer: String,
        internal: String
    },
    type: {
        type: String,
        enum: ['instant', 'scheduled'],
        default: 'scheduled'
    }
}, {
    timestamps: true
})

consultationSchema.index({ user: 1, createdAt: -1 })
consultationSchema.index({ status: 1 })
consultationSchema.index({ assignedSpecialist: 1 })
consultationSchema.index({ scheduledDate: 1 })

consultationSchema.pre('save', function(next) {
    if (!this.consultationNumber) {
        const timestamp = Date.now().toString()
        const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0')
        this.consultationNumber = `CONS${timestamp}${random}`
    }
    next()
})

consultationSchema.methods.acceptBySpecialist = function(specialistId) {
    this.status = EConsultationStatus.ACCEPTED
    this.assignedSpecialist = specialistId
    this.acceptedAt = new Date()
}

consultationSchema.methods.rejectBySpecialist = function(specialistId, reason) {
    this.rejectedBy.push({
        specialist: specialistId,
        reason: reason,
        rejectedAt: new Date()
    })
}

consultationSchema.methods.completeConsultation = function() {
    this.status = EConsultationStatus.COMPLETED
    this.completedAt = new Date()
}

consultationSchema.methods.cancelConsultation = function(reason) {
    this.status = EConsultationStatus.CANCELLED
    this.cancelledAt = new Date()
    this.cancellationReason = reason
}

export default mongoose.model('Consultation', consultationSchema)
