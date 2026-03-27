import { z } from 'zod'

export const createBannerSchema = z.object({
    title: z.string({
        required_error: 'Title is required'
    }).trim().min(1, 'Title is required').max(100, 'Title cannot exceed 100 characters'),
    description: z.string().trim().max(500, 'Description cannot exceed 500 characters').optional().default(''),
    image: z.object({
        url: z.string().url('Invalid image URL format').optional().or(z.literal('')),
        altText: z.string().trim().optional().default('')
    }).optional(),
    desktopImage: z.object({
        url: z.string().url('Invalid desktop image URL format').optional().or(z.literal('')),
        altText: z.string().trim().optional().default('')
    }).optional(),
    mobileImage: z.object({
        url: z.string().url('Invalid mobile image URL format').optional().or(z.literal('')),
        altText: z.string().trim().optional().default('')
    }).optional(),
    link: z.object({
        url: z.string().url('Invalid link URL format').optional().or(z.literal('')),
        text: z.string().trim().max(50, 'Link text cannot exceed 50 characters').optional().default(''),
        target: z.enum(['_self', '_blank'], {
            errorMap: () => ({ message: 'Target must be _self or _blank' })
        }).default('_self')
    }).optional(),
    isActive: z.boolean().default(false),
    displayOrder: z.coerce.number().int('Display order must be an integer').min(0, 'Display order cannot be negative').default(0),
    startDate: z.coerce.date('Invalid start date').optional(),
    endDate: z.coerce.date('Invalid end date').optional()
}).strict().superRefine((data, ctx) => {
    if (data.startDate && data.endDate && data.startDate >= data.endDate) {
        ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: 'End date must be after start date',
            path: ['endDate']
        })
    }
})

export const updateBannerSchema = z.object({
    title: z.string().trim().min(1, 'Title is required').max(100, 'Title cannot exceed 100 characters').optional(),
    description: z.string().trim().max(500, 'Description cannot exceed 500 characters').optional(),
    image: z.object({
        url: z.string().url('Invalid image URL format').optional().or(z.literal('')),
        altText: z.string().trim().optional()
    }).optional(),
    desktopImage: z.object({
        url: z.string().url('Invalid desktop image URL format').optional().or(z.literal('')),
        altText: z.string().trim().optional()
    }).optional(),
    mobileImage: z.object({
        url: z.string().url('Invalid mobile image URL format').optional().or(z.literal('')),
        altText: z.string().trim().optional()
    }).optional(),
    link: z.object({
        url: z.string().url('Invalid link URL format').optional().or(z.literal('')),
        text: z.string().trim().max(50, 'Link text cannot exceed 50 characters').optional(),
        target: z.enum(['_self', '_blank'], {
            errorMap: () => ({ message: 'Target must be _self or _blank' })
        }).optional()
    }).optional(),
    isActive: z.boolean().optional(),
    displayOrder: z.coerce.number().int('Display order must be an integer').min(0, 'Display order cannot be negative').optional(),
    startDate: z.coerce.date('Invalid start date').optional(),
    endDate: z.coerce.date('Invalid end date').optional()
}).strict().superRefine((data, ctx) => {
    if (data.startDate && data.endDate && data.startDate >= data.endDate) {
        ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: 'End date must be after start date',
            path: ['endDate']
        })
    }
}).refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field must be provided for update'
})

export const getBannersQuerySchema = z.object({
    page: z.coerce.number().int('Page must be an integer').min(1, 'Page must be at least 1').default(1),
    limit: z.coerce.number().int('Limit must be an integer').min(1, 'Limit must be at least 1').max(50, 'Limit cannot exceed 50').default(10),
    isActive: z.union([z.coerce.boolean(), z.literal('all')]).optional(),
    sortBy: z.enum(['displayOrder', 'createdAt', 'updatedAt', 'title'], {
        errorMap: () => ({ message: 'Invalid sort field' })
    }).default('displayOrder'),
    sortOrder: z.enum(['asc', 'desc'], {
        errorMap: () => ({ message: 'Sort order must be asc or desc' })
    }).default('asc')
}).strict()

export const bannerIdSchema = z.object({
    id: z.string({
        required_error: 'Banner ID is required'
    }).regex(/^[0-9a-fA-F]{24}$/, 'Invalid banner ID format')
}).strict()

export const toggleBannerStatusSchema = z.object({
    isActive: z.boolean({
        required_error: 'isActive field is required',
        invalid_type_error: 'isActive must be a boolean value'
    })
}).strict()