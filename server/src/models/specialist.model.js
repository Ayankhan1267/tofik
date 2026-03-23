import mongoose from 'mongoose'

const specialistSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        unique: true
    },
    name: {
        type: String,
        required: true,
        trim: true
    },
    email: {
        type: String,
        required: true,
        unique: true,
        trim: true,
        lowercase: true
    },
    phoneNumber: {
        type: String,
        required: true,
        trim: true
    },
    profilePhoto: {
        type: String,
        trim: true
    },
    commissionPercentage: {
        type: Number,
        default: 0,
        min: 0,
        max: 100
    },
    isActive: {
        type: Boolean,
        default: true
    },
    totalPatients: {
        type: Number,
        default: 0
    },
    completedSessions: {
        type: Number,
        default: 0
    },
    totalEarnings: {
        type: Number,
        default: 0
    },
    withdrawnAmount: {
        type: Number,
        default: 0
    }
}, {
    timestamps: true
})

specialistSchema.index({ isActive: 1 })

specialistSchema.virtual('availableBalance').get(function() {
    return this.totalEarnings - this.withdrawnAmount
})

specialistSchema.methods.incrementPatients = function() {
    this.totalPatients += 1
}

specialistSchema.methods.decrementPatients = function() {
    if (this.totalPatients > 0) {
        this.totalPatients -= 1
    }
}

specialistSchema.methods.incrementCompletedSessions = function() {
    this.completedSessions += 1
}

specialistSchema.methods.addEarnings = function(amount) {
    this.totalEarnings += amount
}

specialistSchema.methods.addWithdrawal = function(amount) {
    this.withdrawnAmount += amount
}

export default mongoose.model('Specialist', specialistSchema)
