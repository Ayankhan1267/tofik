import mongoose from 'mongoose'

const bannerSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true,
        trim: true,
        maxlength: 100
    },
    description: {
        type: String,
        trim: true,
        maxlength: 500
    },
    image: {
        url: {
            type: String,
            required: true
        },
        altText: {
            type: String,
            default: ''
        }
    },
    link: {
        url: {
            type: String,
            trim: true
        },
        text: {
            type: String,
            trim: true,
            maxlength: 50
        },
        target: {
            type: String,
            enum: ['_self', '_blank'],
            default: '_self'
        }
    },
    isActive: {
        type: Boolean,
        default: false
    },
    displayOrder: {
        type: Number,
        default: 0
    },
    startDate: {
        type: Date
    },
    endDate: {
        type: Date
    },
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    updatedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    }
}, {
    timestamps: true
})

// Index for active banners query optimization
bannerSchema.index({ isActive: 1, displayOrder: 1 })

// Pre-save middleware to ensure only one banner is active at a time
bannerSchema.pre('save', async function(next) {
    if (this.isActive && this.isModified('isActive')) {
        // Deactivate all other banners when this one is set to active
        await this.constructor.updateMany(
            { _id: { $ne: this._id }, isActive: true },
            { isActive: false }
        )
    }
    next()
})

// Pre-update middleware for findOneAndUpdate operations
bannerSchema.pre('findOneAndUpdate', async function(next) {
    const update = this.getUpdate()
    
    if (update.isActive === true) {
        // Deactivate all other banners
        await this.model.updateMany(
            { _id: { $ne: this.getQuery()._id }, isActive: true },
            { isActive: false }
        )
    }
    next()
})

const bannerModel = mongoose.model('Banner', bannerSchema)
export default bannerModel