import { z } from 'zod'

// Constants matching the API schema
export const EProductCategory = {
    FACE_OIL: 'face-oil',
    SERUM: 'serum',
    MOISTURIZER: 'moisturizer',
    CLEANSER: 'cleanser',
    SUNSCREEN: 'sunscreen',
    MASK: 'mask',
    TONER: 'toner',
    OTHER: 'other'
}

export const ESkinType = {
    OILY: 'oily',
    DRY: 'dry',
    COMBINATION: 'combination',
    SENSITIVE: 'sensitive',
    NORMAL: 'normal',
    ACNE_PRONE: 'acne-prone',
    MATURE: 'mature'
}

export const ESkinConcerns = {
    AGING: 'aging',
    ACNE: 'acne',
    DRYNESS: 'dryness',
    PIGMENTATION: 'pigmentation',
    DULLNESS: 'dullness',
    SENSITIVITY: 'sensitivity',
    PORES: 'pores',
    WRINKLES: 'wrinkles'
}

export const EProductStatus = {
    ACTIVE: 'active',
    INACTIVE: 'inactive',
    DISCONTINUED: 'discontinued',
    COMING_SOON: 'coming-soon'
}

export const EProductBadge = {
    BESTSELLER: 'bestseller',
    NEW_ARRIVAL: 'new-arrival',
    LIMITED_EDITION: 'limited-edition',
    EDITOR_CHOICE: 'editor-choice',
    CUSTOMER_FAVORITE: 'customer-favorite'
}

export const ESubscriptionInterval = {
    WEEKLY: 'weekly',
    BI_WEEKLY: 'bi-weekly',
    MONTHLY: 'monthly',
    BI_MONTHLY: 'bi-monthly',
    QUARTERLY: 'quarterly'
}

export const ECurrency = {
    INR: 'INR',
    USD: 'USD',
    EUR: 'EUR'
}

const variantSchema = z.object({
    size: z.string().min(1, 'Size is required'),
    price: z.object({
        original: z.coerce.number().positive('Original price must be a positive number'),
        discounted: z.coerce.number().positive('Discounted price must be a positive number').optional().or(z.literal('')),
        currency: z.enum(Object.values(ECurrency)).default(ECurrency.INR)
    }),
    stock: z.coerce.number().int('Stock must be an integer').min(0, 'Stock cannot be negative'),
    sku: z.string().min(1, 'SKU is required').max(50, 'SKU cannot exceed 50 characters'),
    weight: z.coerce.number().positive('Weight must be positive').optional().or(z.literal('')),
    isDefault: z.boolean().default(false)
})

const ingredientSchema = z.object({
    name: z.string().min(1, 'Ingredient name is required').max(100, 'Ingredient name cannot exceed 100 characters'),
    purpose: z.string().max(200, 'Purpose cannot exceed 200 characters').optional(),
    concentration: z.string().max(20, 'Concentration cannot exceed 20 characters').optional(),
    featured: z.boolean().default(false)
})

const faqSchema = z.object({
    question: z.string().min(1, 'Question is required').max(500, 'Question cannot exceed 500 characters'),
    answer: z.string().min(1, 'Answer is required').max(2000, 'Answer cannot exceed 2000 characters'),
    order: z.number().int('Order must be an integer').min(0, 'Order cannot be negative').default(0)
})

const howToUseSchema = z.object({
    step: z.number().int('Step must be an integer').positive('Step must be positive'),
    instruction: z.string().min(1, 'Instruction is required').max(500, 'Instruction cannot exceed 500 characters')
})

export const productSchema = z.object({
    name: z.string().min(1, 'Product name is required').max(200, 'Product name cannot exceed 200 characters'),
    slug: z
        .string()
        .min(1, 'Slug is required')
        .max(200, 'Slug cannot exceed 200 characters')
        .regex(/^[a-z0-9-]+$/, 'Slug must contain only lowercase letters, numbers, and hyphens'),
    description: z.object({
        short: z.string().min(1, 'Short description is required').max(200, 'Short description cannot exceed 200 characters'),
        long: z.string().max(5000, 'Long description cannot exceed 5000 characters').optional()
    }),
    category: z.enum(Object.values(EProductCategory), {
        errorMap: () => ({ message: 'Category is required' })
    }),
    subcategory: z.string().max(100, 'Subcategory cannot exceed 100 characters').optional(),
    skinType: z
        .array(z.enum(Object.values(ESkinType)))
        .min(1, 'At least one skin type must be selected')
        .max(7, 'Cannot select more than 7 skin types'),
    keyBenefits: z
        .array(z.string().min(1, 'Benefit cannot be empty').max(200, 'Benefit cannot exceed 200 characters'))
        .max(10, 'Cannot have more than 10 key benefits')
        .optional(),
    skinConcerns: z
        .array(z.enum(Object.values(ESkinConcerns)))
        .max(8, 'Cannot select more than 8 skin concerns')
        .optional(),
    images: z.array(z.any()).min(1, 'At least one image is required').max(10, 'Cannot have more than 10 images'),
    variants: z.array(variantSchema).min(1, 'At least one variant is required').max(5, 'Cannot have more than 5 variants'),
    discountPercentage: z.coerce.number().min(0, 'Discount cannot be negative').max(100, 'Discount cannot exceed 100%').optional(),
    subscription: z
        .object({
            available: z.boolean().default(false),
            discount: z.coerce
                .number()
                .min(0, 'Subscription discount cannot be negative')
                .max(100, 'Subscription discount cannot exceed 100%')
                .optional(),
            intervals: z
                .array(z.enum(Object.values(ESubscriptionInterval)))
                .max(5, 'Cannot have more than 5 subscription intervals')
                .optional()
        })
        .optional(),
    attributes: z
        .object({
            paraben_free: z.boolean().default(false),
            sulfate_free: z.boolean().default(false),
            clinically_tested: z.boolean().default(false),
            cruelty_free: z.boolean().default(false),
            vegan: z.boolean().default(false),
            organic: z.boolean().default(false),
            dermatologist_tested: z.boolean().default(false)
        })
        .optional(),
    ingredients: z.array(ingredientSchema).max(50, 'Cannot have more than 50 ingredients').optional(),
    howToUse: z.array(howToUseSchema).max(10, 'Cannot have more than 10 usage steps').optional(),
    faqs: z.array(faqSchema).max(20, 'Cannot have more than 20 FAQs').optional(),
    status: z.enum(Object.values(EProductStatus)).default(EProductStatus.ACTIVE),
    badges: z
        .array(z.enum(Object.values(EProductBadge)))
        .max(3, 'Cannot have more than 3 badges')
        .optional(),
    shipping: z
        .object({
            freeShippingThreshold: z.coerce.number().min(0, 'Free shipping threshold cannot be negative').default(400),
            weight: z.coerce.number().positive('Weight must be positive').optional().or(z.literal('')),
            dimensions: z
                .object({
                    length: z.coerce.number().positive('Length must be positive').optional().or(z.literal('')),
                    width: z.coerce.number().positive('Width must be positive').optional().or(z.literal('')),
                    height: z.coerce.number().positive('Height must be positive').optional().or(z.literal(''))
                })
                .optional()
        })
        .optional(),
    inventory: z
        .object({
            trackQuantity: z.boolean().default(true),
            continueSellingWhenOutOfStock: z.boolean().default(false),
            lowStockThreshold: z.coerce
                .number()
                .int('Low stock threshold must be an integer')
                .min(0, 'Low stock threshold cannot be negative')
                .default(10)
        })
        .optional(),
    frequentlyBoughtTogether: z
        .array(z.string().min(1, 'Product ID cannot be empty'))
        .max(10, 'Cannot have more than 10 frequently bought together products')
        .optional()
})
