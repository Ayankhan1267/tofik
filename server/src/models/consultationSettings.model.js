import mongoose from 'mongoose'

const consultationSettingsSchema = new mongoose.Schema({
    sessionPrice: {
        type: Number,
        required: true,
        default: 0,
        min: 0
    },
    currency: {
        type: String,
        default: 'INR'
    },
    isFree: {
        type: Boolean,
        default: true
    },
    updatedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    }
}, {
    timestamps: true
})

consultationSettingsSchema.methods.updatePrice = function(price, adminId) {
    this.sessionPrice = price
    this.isFree = price === 0
    this.updatedBy = adminId
}

export default mongoose.model('ConsultationSettings', consultationSettingsSchema)
