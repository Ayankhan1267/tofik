import mongoose from 'mongoose'

const offerSchema = new mongoose.Schema({
    name: { type: String, required: true, trim: true },
    type: {
        type: String,
        enum: ['buy_x_get_y', 'free_gift', 'prepaid_discount', 'cod_advance'],
        required: true,
    },
    isActive: { type: Boolean, default: true },
    description: { type: String, default: '' },

    // buy_x_get_y — "Buy 2 Get 1 Free"
    buyQty:  { type: Number },
    getQty:  { type: Number },

    // free_gift — gift included with order
    giftName:        { type: String },
    giftDescription: { type: String },
    giftValue:       { type: Number },
    giftImage:       { type: String },

    // prepaid_discount — extra % or ₹ off on online payment
    discountType:  { type: String, enum: ['percent', 'fixed'] },
    discountValue: { type: Number },
    label:         { type: String },   // shown on checkout e.g. "Extra 5% off on prepaid"

    // cod_advance — charge ₹59 upfront for COD
    advanceAmount: { type: Number, default: 59 },
    advanceLabel:  { type: String, default: 'Pay ₹59 now, rest on delivery' },

    // Conditions
    minOrderAmount: { type: Number, default: 0 },
    startDate: { type: Date },
    endDate:   { type: Date },
}, { timestamps: true })

// Virtual: is currently valid
offerSchema.virtual('isValid').get(function () {
    if (!this.isActive) return false
    const now = new Date()
    if (this.startDate && this.startDate > now) return false
    if (this.endDate && this.endDate < now) return false
    return true
})

offerSchema.set('toJSON', { virtuals: true })

export default mongoose.model('Offer', offerSchema)
