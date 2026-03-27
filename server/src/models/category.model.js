import mongoose from 'mongoose'

const categorySchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true,
        maxlength: 50
    },
    slug: {
        type: String,
        required: true,
        trim: true,
        lowercase: true,
        unique: true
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
    displayOrder: {
        type: Number,
        default: 0
    },
    isActive: {
        type: Boolean,
        default: true
    },
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    }
}, {
    timestamps: true
})

categorySchema.index({ isActive: 1, displayOrder: 1 })

const categoryModel = mongoose.model('Category', categorySchema)
export default categoryModel
