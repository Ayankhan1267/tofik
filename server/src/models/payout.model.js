import mongoose from 'mongoose'
import { EPayoutStatus } from '../constant/application.js'

const payoutSchema = new mongoose.Schema({
    payoutNumber: {
        type: String,
        unique: true
    },
    specialist: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Specialist',
        required: true
    },
    amount: {
        type: Number,
        required: true,
        min: 0
    },
    paymentMethod: {
        type: String,
        required: true,
        enum: ['upi', 'bank_transfer']
    },
    upiDetails: {
        upiId: {
            type: String,
            trim: true
        },
        name: {
            type: String,
            trim: true
        }
    },
    bankDetails: {
        accountNumber: {
            type: String,
            trim: true
        },
        ifscCode: {
            type: String,
            trim: true,
            uppercase: true
        },
        accountHolderName: {
            type: String,
            trim: true
        },
        bankName: {
            type: String,
            trim: true
        },
        branchName: {
            type: String,
            trim: true
        }
    },
    status: {
        type: String,
        enum: Object.values(EPayoutStatus),
        default: EPayoutStatus.PENDING
    },
    requestedAt: {
        type: Date,
        default: Date.now
    },
    approvedAt: {
        type: Date
    },
    approvedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    },
    paidAt: {
        type: Date
    },
    paidBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    },
    rejectedAt: {
        type: Date
    },
    rejectedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    },
    rejectionReason: {
        type: String,
        trim: true
    },
    transactionId: {
        type: String,
        trim: true
    },
    notes: {
        type: String,
        trim: true
    }
}, {
    timestamps: true
})

payoutSchema.index({ specialist: 1, createdAt: -1 })
payoutSchema.index({ status: 1 })
payoutSchema.index({ requestedAt: -1 })

payoutSchema.pre('save', function(next) {
    if (!this.payoutNumber) {
        const timestamp = Date.now().toString()
        const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0')
        this.payoutNumber = `PAYOUT${timestamp}${random}`
    }
    next()
})

payoutSchema.methods.approve = function(adminId) {
    this.status = EPayoutStatus.APPROVED
    this.approvedAt = new Date()
    this.approvedBy = adminId
}

payoutSchema.methods.markPaid = function(adminId, transactionId) {
    this.status = EPayoutStatus.PAID
    this.paidAt = new Date()
    this.paidBy = adminId
    if (transactionId) {
        this.transactionId = transactionId
    }
}

payoutSchema.methods.reject = function(adminId, reason) {
    this.status = EPayoutStatus.REJECTED
    this.rejectedAt = new Date()
    this.rejectedBy = adminId
    this.rejectionReason = reason
}

export default mongoose.model('Payout', payoutSchema)
