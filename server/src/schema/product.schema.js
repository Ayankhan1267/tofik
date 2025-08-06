import { z } from 'zod'
import { EProductCategory, ESkinType, EProductStatus, EProductBadge, ESubscriptionInterval, ECurrency } from '../constant/application.js'

const variantSchema = z.object({
    size: z.string().min(1, 'Size is required'),
    price: z.object({
        original: z.number().positive('Original price must be positive'),
        discounted: z.number().positive('Discounted price must be positive').optional(),
        currency: z.enum(Object.values(ECurrency)).default(ECurrency.INR)
    }),
    stock: z.number().int('Stock must be an integer').min(0, 'Stock cannot be negative'),
    sku: z.string().min(1, 'SKU is required').max(50, 'SKU cannot exceed 50 characters'),
    weight: z.number().positive('Weight must be positive').optional(),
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

const imageSchema = z.object({
    url: z.string().url('Invalid image URL'),
    alt: z.string().min(1, 'Alt text is required').max(200, 'Alt text cannot exceed 200 characters'),
    isPrimary: z.boolean().default(false),
    order: z.number().int('Order must be an integer').min(0, 'Order cannot be negative').default(0)
})

const howToUseSchema = z.object({
    step: z.number().int('Step must be an integer').positive('Step must be positive'),
    instruction: z.string().min(1, 'Instruction is required').max(500, 'Instruction cannot exceed 500 characters')
})

export const createProductSchema = z.object({
    name: z.string().min(1, 'Product name is required').max(200, 'Product name cannot exceed 200 characters'),
    slug: z
        .string()
        .min(1, 'Slug is required')
        .max(200, 'Slug cannot exceed 200 characters')
        .regex(/^[a-z0-9-]+$/, 'Slug must contain only lowercase letters, numbers, and hyphens'),
    description: z.object({
        short: z.string().min(1, 'Short description is required').max(200, 'Short description cannot exceed 200 characters'),
        long: z.string().min(1, 'Long description is required').max(5000, 'Long description cannot exceed 5000 characters')
    }),
    category: z.enum(Object.values(EProductCategory), {
        errorMap: () => ({ message: 'Invalid category' })
    }),
    subcategory: z.string().max(100, 'Subcategory cannot exceed 100 characters').optional(),
    skinType: z
        .array(z.enum(Object.values(ESkinType)))
        .min(1, 'At least one skin type must be selected')
        .max(7, 'Cannot select more than 7 skin types'),
    keyBenefits: z.array(z.string().max(200, 'Benefit cannot exceed 200 characters')).max(10, 'Cannot have more than 10 key benefits').optional(),
    skinConcerns: z
        .array(z.string().min(1, 'Skin concern cannot be empty').max(50, 'Skin concern cannot exceed 50 characters'))
        .max(8, 'Cannot select more than 8 skin concerns')
        .optional(),
    images: z.array(imageSchema).min(1, 'At least one image is required').max(10, 'Cannot have more than 10 images'),
    variants: z.array(variantSchema).min(1, 'At least one variant is required').max(5, 'Cannot have more than 5 variants'),
    basePrice: z.number().positive('Base price must be positive'),
    discountPercentage: z.number().min(0, 'Discount cannot be negative').max(100, 'Discount cannot exceed 100%').optional(),
    subscription: z
        .object({
            available: z.boolean().default(false),
            discount: z.number().min(0, 'Subscription discount cannot be negative').max(100, 'Subscription discount cannot exceed 100%').optional(),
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
    keyIngredients: z
        .array(z.string().max(100, 'Key ingredient cannot exceed 100 characters'))
        .max(10, 'Cannot have more than 10 key ingredients')
        .optional(),
    howToUse: z.array(howToUseSchema).max(10, 'Cannot have more than 10 usage steps').optional(),
    faqs: z.array(faqSchema).max(20, 'Cannot have more than 20 FAQs').optional(),
    status: z.enum(Object.values(EProductStatus)).default(EProductStatus.ACTIVE),
    badges: z
        .array(z.enum(Object.values(EProductBadge)))
        .max(3, 'Cannot have more than 3 badges')
        .optional(),
    shipping: z
        .object({
            freeShippingThreshold: z.number().min(0, 'Free shipping threshold cannot be negative').default(400),
            weight: z.number().positive('Weight must be positive').optional(),
            dimensions: z
                .object({
                    length: z.number().positive('Length must be positive').optional(),
                    width: z.number().positive('Width must be positive').optional(),
                    height: z.number().positive('Height must be positive').optional()
                })
                .optional()
        })
        .optional(),
    inventory: z
        .object({
            trackQuantity: z.boolean().default(true),
            continueSellingWhenOutOfStock: z.boolean().default(false),
            lowStockThreshold: z.number().int('Low stock threshold must be an integer').min(0, 'Low stock threshold cannot be negative').default(10)
        })
        .optional(),
    frequentlyUsedProducts: z
        .array(z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid product ID format'))
        .max(10, 'Cannot have more than 10 frequently used products')
        .optional()
})

export const updateProductSchema = z.object({
    name: z.string().min(1, 'Product name is required').max(200, 'Product name cannot exceed 200 characters').optional(),
    slug: z
        .string()
        .min(1, 'Slug is required')
        .max(200, 'Slug cannot exceed 200 characters')
        .regex(/^[a-z0-9-]+$/, 'Slug must contain only lowercase letters, numbers, and hyphens')
        .optional(),
    description: z
        .object({
            short: z.string().min(1, 'Short description is required').max(200, 'Short description cannot exceed 200 characters').optional(),
            long: z.string().min(1, 'Long description is required').max(5000, 'Long description cannot exceed 5000 characters').optional()
        })
        .optional(),
    category: z.enum(Object.values(EProductCategory)).optional(),
    subcategory: z.string().max(100, 'Subcategory cannot exceed 100 characters').optional(),
    skinType: z
        .array(z.enum(Object.values(ESkinType)))
        .min(1, 'At least one skin type must be selected')
        .max(7, 'Cannot select more than 7 skin types')
        .optional(),
    keyBenefits: z.array(z.string().max(200, 'Benefit cannot exceed 200 characters')).max(10, 'Cannot have more than 10 key benefits').optional(),
    skinConcerns: z
        .array(z.string().min(1, 'Skin concern cannot be empty').max(50, 'Skin concern cannot exceed 50 characters'))
        .max(8, 'Cannot select more than 8 skin concerns')
        .optional(),
    images: z.array(imageSchema).min(1, 'At least one image is required').max(10, 'Cannot have more than 10 images').optional(),
    variants: z.array(variantSchema).min(1, 'At least one variant is required').max(5, 'Cannot have more than 5 variants').optional(),
    basePrice: z.number().positive('Base price must be positive').optional(),
    discountPercentage: z.number().min(0, 'Discount cannot be negative').max(100, 'Discount cannot exceed 100%').optional(),
    subscription: z
        .object({
            available: z.boolean().optional(),
            discount: z.number().min(0, 'Subscription discount cannot be negative').max(100, 'Subscription discount cannot exceed 100%').optional(),
            intervals: z
                .array(z.enum(Object.values(ESubscriptionInterval)))
                .max(5, 'Cannot have more than 5 subscription intervals')
                .optional()
        })
        .optional(),
    attributes: z
        .object({
            paraben_free: z.boolean().optional(),
            sulfate_free: z.boolean().optional(),
            clinically_tested: z.boolean().optional(),
            cruelty_free: z.boolean().optional(),
            vegan: z.boolean().optional(),
            organic: z.boolean().optional(),
            dermatologist_tested: z.boolean().optional()
        })
        .optional(),
    ingredients: z.array(ingredientSchema).max(50, 'Cannot have more than 50 ingredients').optional(),
    keyIngredients: z
        .array(z.string().max(100, 'Key ingredient cannot exceed 100 characters'))
        .max(10, 'Cannot have more than 10 key ingredients')
        .optional(),
    howToUse: z.array(howToUseSchema).max(10, 'Cannot have more than 10 usage steps').optional(),
    faqs: z.array(faqSchema).max(20, 'Cannot have more than 20 FAQs').optional(),
    status: z.enum(Object.values(EProductStatus)).optional(),
    badges: z
        .array(z.enum(Object.values(EProductBadge)))
        .max(3, 'Cannot have more than 3 badges')
        .optional(),
    shipping: z
        .object({
            freeShippingThreshold: z.number().min(0, 'Free shipping threshold cannot be negative').optional(),
            weight: z.number().positive('Weight must be positive').optional(),
            dimensions: z
                .object({
                    length: z.number().positive('Length must be positive').optional(),
                    width: z.number().positive('Width must be positive').optional(),
                    height: z.number().positive('Height must be positive').optional()
                })
                .optional()
        })
        .optional(),
    inventory: z
        .object({
            trackQuantity: z.boolean().optional(),
            continueSellingWhenOutOfStock: z.boolean().optional(),
            lowStockThreshold: z.number().int('Low stock threshold must be an integer').min(0, 'Low stock threshold cannot be negative').optional()
        })
        .optional(),
    frequentlyUsedProducts: z
        .array(z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid product ID format'))
        .max(10, 'Cannot have more than 10 frequently used products')
        .optional()
})

export const getProductsQuerySchema = z.object({
    page: z
        .string()
        .regex(/^\d+$/, 'Page must be a number')
        .transform(Number)
        .refine((val) => val > 0, 'Page must be greater than 0')
        .default('1'),
    limit: z
        .string()
        .regex(/^\d+$/, 'Limit must be a number')
        .transform(Number)
        .refine((val) => val > 0 && val <= 100, 'Limit must be between 1 and 100')
        .default('20'),
    category: z.enum(Object.values(EProductCategory)).optional(),
    skinType: z
        .string()
        .refine((val) => Object.values(ESkinType).includes(val), 'Invalid skin type')
        .optional(),
    skinConcerns: z.string().min(1, 'Skin concern cannot be empty').max(50, 'Skin concern cannot exceed 50 characters').optional(),
    status: z.enum(Object.values(EProductStatus)).default(EProductStatus.ACTIVE),
    minPrice: z
        .string()
        .regex(/^\d+(\.\d{1,2})?$/, 'Invalid price format')
        .transform(Number)
        .optional(),
    maxPrice: z
        .string()
        .regex(/^\d+(\.\d{1,2})?$/, 'Invalid price format')
        .transform(Number)
        .optional(),
    search: z.string().max(100, 'Search query cannot exceed 100 characters').optional(),
    sortBy: z.enum(['name', 'price', 'createdAt', 'popularity']).default('createdAt'),
    sortOrder: z.enum(['asc', 'desc']).default('desc'),
    badges: z
        .string()
        .refine((val) => Object.values(EProductBadge).includes(val), 'Invalid badge')
        .optional()
})

export const productIdSchema = z.object({
    id: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid product ID format')
})

export const bulkUpdateProductsSchema = z.object({
    productIds: z
        .array(z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid product ID format'))
        .min(1, 'At least one product ID is required')
        .max(100, 'Cannot update more than 100 products at once'),
    updates: z.object({
        status: z.enum(Object.values(EProductStatus)).optional(),
        badges: z
            .array(z.enum(Object.values(EProductBadge)))
            .max(3, 'Cannot have more than 3 badges')
            .optional(),
        discountPercentage: z.number().min(0, 'Discount cannot be negative').max(100, 'Discount cannot exceed 100%').optional()
    })
})
