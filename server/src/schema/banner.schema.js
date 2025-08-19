import Joi from 'joi'

const createBannerSchema = Joi.object({
    title: Joi.string().trim().min(1).max(100).required().messages({
        'string.empty': 'Title is required',
        'string.max': 'Title cannot exceed 100 characters',
        'any.required': 'Title is required'
    }),
    description: Joi.string().trim().max(500).allow('').optional(),
    image: Joi.object({
        url: Joi.string().uri().required().messages({
            'string.uri': 'Invalid image URL format',
            'any.required': 'Image URL is required'
        }),
        altText: Joi.string().trim().allow('').optional()
    }).required(),
    link: Joi.object({
        url: Joi.string().uri().allow('').optional(),
        text: Joi.string().trim().max(50).allow('').optional(),
        target: Joi.string().valid('_self', '_blank').default('_self')
    }).optional(),
    isActive: Joi.boolean().default(false),
    displayOrder: Joi.number().integer().min(0).default(0),
    startDate: Joi.date().iso().optional(),
    endDate: Joi.date().iso().min(Joi.ref('startDate')).optional()
}).unknown(false)

const updateBannerSchema = Joi.object({
    title: Joi.string().trim().min(1).max(100).optional(),
    description: Joi.string().trim().max(500).allow('').optional(),
    image: Joi.object({
        url: Joi.string().uri().required(),
        altText: Joi.string().trim().allow('').optional()
    }).optional(),
    link: Joi.object({
        url: Joi.string().uri().allow('').optional(),
        text: Joi.string().trim().max(50).allow('').optional(),
        target: Joi.string().valid('_self', '_blank').optional()
    }).optional(),
    isActive: Joi.boolean().optional(),
    displayOrder: Joi.number().integer().min(0).optional(),
    startDate: Joi.date().iso().optional(),
    endDate: Joi.date().iso().min(Joi.ref('startDate')).optional()
}).min(1).unknown(false)

const getBannersQuerySchema = Joi.object({
    page: Joi.number().integer().min(1).default(1),
    limit: Joi.number().integer().min(1).max(50).default(10),
    isActive: Joi.boolean().optional(),
    sortBy: Joi.string().valid('displayOrder', 'createdAt', 'updatedAt', 'title').default('displayOrder'),
    sortOrder: Joi.string().valid('asc', 'desc').default('asc')
}).unknown(false)

const bannerIdSchema = Joi.object({
    id: Joi.string().regex(/^[0-9a-fA-F]{24}$/).required().messages({
        'string.pattern.base': 'Invalid banner ID format',
        'any.required': 'Banner ID is required'
    })
}).unknown(false)

const toggleBannerStatusSchema = Joi.object({
    isActive: Joi.boolean().required().messages({
        'any.required': 'isActive field is required',
        'boolean.base': 'isActive must be a boolean value'
    })
}).unknown(false)

export {
    createBannerSchema,
    updateBannerSchema,
    getBannersQuerySchema,
    bannerIdSchema,
    toggleBannerStatusSchema
}