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
            default: ''
        },
        altText: {
            type: String,
            default: ''
        }
    },
    desktopImage: {
        url: {
            type: String,
            default: ''
        },
        altText: {
            type: String,
            default: ''
        }
    },
    mobileImage: {
        url: {
            type: String,
            default: ''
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

// Multiple banners can be active simultaneously (displayed as carousel)

const bannerModel = mongoose.model('Banner', bannerSchema)
export default bannerModel