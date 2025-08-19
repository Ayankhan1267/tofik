import { z } from 'zod'

export const getLowStockAlertsQuerySchema = z.object({
    threshold: z.coerce.number().int('Threshold must be an integer').min(0, 'Threshold cannot be negative').max(1000, 'Threshold cannot exceed 1000').default(10),
    page: z.coerce.number().int('Page must be an integer').min(1, 'Page must be at least 1').default(1),
    limit: z.coerce.number().int('Limit must be an integer').min(1, 'Limit must be at least 1').max(100, 'Limit cannot exceed 100').default(50),
    sortBy: z.enum(['stock', 'name', 'category', 'createdAt', 'updatedAt'], {
        errorMap: () => ({ message: 'Invalid sort field' })
    }).default('stock'),
    sortOrder: z.enum(['asc', 'desc'], {
        errorMap: () => ({ message: 'Sort order must be asc or desc' })
    }).default('asc'),
    category: z.string().trim().optional(),
    status: z.enum(['active', 'inactive', 'draft'], {
        errorMap: () => ({ message: 'Invalid status value' })
    }).default('active')
}).strict()

export const getStockSummaryQuerySchema = z.object({
    threshold: z.coerce.number().int('Threshold must be an integer').min(0, 'Threshold cannot be negative').max(1000, 'Threshold cannot exceed 1000').default(10)
}).strict()