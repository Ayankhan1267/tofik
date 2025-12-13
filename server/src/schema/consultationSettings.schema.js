import { z } from 'zod'

export const updateSessionPriceSchema = z.object({
    sessionPrice: z.number().min(0),
    currency: z.string().default('INR').optional()
})

export const getSettingsSchema = z.object({}).optional()
