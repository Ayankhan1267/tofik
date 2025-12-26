import { z } from 'zod'

export const markPaymentReceivedSchema = z.object({
    sessionAmount: z.number().positive('Session amount must be positive'),
    paymentMethod: z.enum(['cash', 'upi', 'bank_transfer', 'razorpay', 'other']),
    paymentNotes: z.string().optional()
})

export const updatePaymentDetailsSchema = z.object({
    sessionAmount: z.number().positive('Session amount must be positive').optional(),
    paymentMethod: z.enum(['cash', 'upi', 'bank_transfer', 'razorpay', 'other']).optional(),
    paymentNotes: z.string().optional()
})

export const getSessionsQuerySchema = z.object({
    page: z.string().optional(),
    limit: z.string().optional(),
    status: z.enum(['scheduled', 'in_progress', 'completed', 'cancelled', 'no_show']).optional(),
    paymentReceived: z.enum(['true', 'false']).optional(),
    specialistId: z.string().optional(),
    search: z.string().optional()
})
