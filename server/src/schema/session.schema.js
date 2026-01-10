import { z } from 'zod'

export const createSessionSchema = z.object({
    consultationId: z.string().regex(/^[0-9a-fA-F]{24}$/),
    scheduledStartTime: z.string().datetime()
})

export const updateSessionStatusSchema = z.object({
    status: z.enum(['scheduled', 'in_progress', 'completed', 'cancelled', 'no_show'])
})

export const cancelSessionSchema = z.object({
    reason: z.string().min(1, { message: 'Cancellation reason is required.' })
})

export const joinSessionSchema = z.object({
    sessionToken: z.string()
})

export const sessionIdSchema = z.object({
    id: z.string().regex(/^[0-9a-fA-F]{24}$/)
})

export const getSessionsQuerySchema = z.object({
    page: z.string().regex(/^\d+$/).optional(),
    limit: z.string().regex(/^\d+$/).optional(),
    status: z.enum(['scheduled', 'in_progress', 'completed', 'cancelled', 'no_show']).optional()
})
