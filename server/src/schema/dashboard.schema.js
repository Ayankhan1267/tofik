import { z } from 'zod'

export const getDashboardStatsQuerySchema = z.object({
    filter: z.enum(['today', '7d', '30d', '60d'])
        .optional()
        .default('30d'),
    startDate: z.string()
        .refine((date) => {
            const parsedDate = new Date(date)
            return !isNaN(parsedDate.getTime())
        }, 'Invalid start date format')
        .optional(),
    endDate: z.string()
        .refine((date) => {
            const parsedDate = new Date(date)
            return !isNaN(parsedDate.getTime())
        }, 'Invalid end date format')
        .optional()
}).refine(
    (data) => {
        if (data.startDate && !data.endDate) {
            return false
        }
        if (data.endDate && !data.startDate) {
            return false
        }
        if (data.startDate && data.endDate) {
            return new Date(data.startDate) <= new Date(data.endDate)
        }
        return true
    },
    {
        message: 'Both startDate and endDate must be provided together, and startDate must be before endDate'
    }
)

export const getAnalyticsStatsQuerySchema = z.object({
    filter: z.enum(['today', '7d', '15d', '30d', '45d', '60d'])
        .optional()
        .default('30d'),
    startDate: z.string()
        .refine((date) => {
            const parsedDate = new Date(date)
            return !isNaN(parsedDate.getTime())
        }, 'Invalid start date format')
        .optional(),
    endDate: z.string()
        .refine((date) => {
            const parsedDate = new Date(date)
            return !isNaN(parsedDate.getTime())
        }, 'Invalid end date format')
        .optional()
}).refine(
    (data) => {
        if (data.startDate && !data.endDate) {
            return false
        }
        if (data.endDate && !data.startDate) {
            return false
        }
        if (data.startDate && data.endDate) {
            return new Date(data.startDate) <= new Date(data.endDate)
        }
        return true
    },
    {
        message: 'Both startDate and endDate must be provided together, and startDate must be before endDate'
    }
)