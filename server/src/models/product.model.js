import mongoose from 'mongoose'
import {
    EProductCategory,
    ESkinType,
    ESkinConcerns,
    EProductStatus,
    EProductBadge,
    ESubscriptionInterval,
    ECurrency
} from '../constant/application.js'

const variantSchema = new mongoose.Schema({
    size: {
        type: String,
        required: true
    },
    price: {
        original: {
            type: Number,
            required: true
        },
        discounted: {
            type: Number
        },
        currency: {
            type: String,
            enum: Object.values(ECurrency),
            default: ECurrency.INR
        }
    },
    stock: {
        type: Number,
        required: true,
        min: 0
    },
    sku: {
        type: String,
        unique: true,
        required: true
    },
    weight: {
        type: Number
    },
    isDefault: {
        type: Boolean,
        default: false
    }
})

const ingredientSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true
    },
    purpose: {
        type: String,
        trim: true
    },
    concentration: {
        type: String
    },
    featured: {
        type: Boolean,
        default: false
    }
})

const faqSchema = new mongoose.Schema({
    question: {
        type: String,
        required: true,
        trim: true
    },
    answer: {
        type: String,
        required: true,
        trim: true
    },
    order: {
        type: Number,
        default: 0
    }
})

const productSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true,
            index: true
        },
        slug: {
            type: String,
            required: true,
            unique: true,
            lowercase: true
        },
        description: {
            short: {
                type: String,
                required: true,
                maxlength: 200
            },
            long: {
                type: String,
                required: true
            }
        },
        category: {
            type: String,
            required: true,
            enum: Object.values(EProductCategory)
        },
        subcategory: {
            type: String
        },
        skinType: [
            {
                type: String,
                enum: Object.values(ESkinType)
            }
        ],
        keyBenefits: [
            {
                type: String,
                trim: true
            }
        ],
        skinConcerns: [
            {
                type: String,
                enum: Object.values(ESkinConcerns)
            }
        ],
        images: [
            {
                url: {
                    type: String,
                    required: true
                },
                alt: {
                    type: String,
                    required: true
                },
                isPrimary: {
                    type: Boolean,
                    default: false
                },
                order: {
                    type: Number,
                    default: 0
                }
            }
        ],
        variants: [variantSchema],
        basePrice: {
            type: Number,
            required: true
        },
        discountPercentage: {
            type: Number,
            min: 0,
            max: 100
        },
        subscription: {
            available: {
                type: Boolean,
                default: false
            },
            discount: {
                type: Number,
                min: 0,
                max: 100
            },
            intervals: [
                {
                    type: String,
                    enum: Object.values(ESubscriptionInterval)
                }
            ]
        },
        attributes: {
            paraben_free: {
                type: Boolean,
                default: false
            },
            sulfate_free: {
                type: Boolean,
                default: false
            },
            clinically_tested: {
                type: Boolean,
                default: false
            },
            cruelty_free: {
                type: Boolean,
                default: false
            },
            vegan: {
                type: Boolean,
                default: false
            },
            organic: {
                type: Boolean,
                default: false
            },
            dermatologist_tested: {
                type: Boolean,
                default: false
            }
        },
        ingredients: [ingredientSchema],
        keyIngredients: [
            {
                type: String,
                trim: true
            }
        ],
        howToUse: [
            {
                step: {
                    type: Number,
                    required: true
                },
                instruction: {
                    type: String,
                    required: true,
                    trim: true
                }
            }
        ],
        faqs: [faqSchema],
        status: {
            type: String,
            enum: Object.values(EProductStatus),
            default: EProductStatus.ACTIVE
        },
        badges: [
            {
                type: String,
                enum: Object.values(EProductBadge)
            }
        ],
        shipping: {
            freeShippingThreshold: {
                type: Number,
                default: 400
            },
            weight: {
                type: Number
            },
            dimensions: {
                length: Number,
                width: Number,
                height: Number
            }
        },
        inventory: {
            trackQuantity: {
                type: Boolean,
                default: true
            },
            continueSellingWhenOutOfStock: {
                type: Boolean,
                default: false
            },
            lowStockThreshold: {
                type: Number,
                default: 10
            }
        },
        frequentlyUsedProducts: [
            {

                type: mongoose.Schema.Types.ObjectId,
                ref: 'Product'
            }
        ]
    },
    {
        timestamps: true,
        toJSON: { virtuals: true },
        toObject: { virtuals: true }
    }
)

productSchema.index({ name: 'text', description: 'text' })
productSchema.index({ category: 1, status: 1 })
productSchema.index({ createdAt: -1 })
productSchema.index({ skinType: 1 })
productSchema.index({ 'variants.price.discounted': 1 })

productSchema.virtual('currentDiscount').get(function () {
    if (this.variants && this.variants.length > 0) {
        const defaultVariant = this.variants.find((v) => v.isDefault) || this.variants[0]
        if (defaultVariant.price.discounted && defaultVariant.price.original) {
            return Math.round(((defaultVariant.price.original - defaultVariant.price.discounted) / defaultVariant.price.original) * 100)
        }
    }
    return 0
})

productSchema.virtual('currentPrice').get(function () {
    if (this.variants && this.variants.length > 0) {
        const defaultVariant = this.variants.find((v) => v.isDefault) || this.variants[0]
        return defaultVariant.price.discounted || defaultVariant.price.original
    }
    return this.basePrice
})

export default mongoose.model('Product', productSchema)
