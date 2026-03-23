import { z } from 'zod'

export const createConsultationSchema = z.object({
    fullName: z.string().trim().min(1).max(100),
    lastName: z.string().trim().min(1).max(100),
    age: z.number().min(1).max(150),
    address: z.object({
        street: z.string().trim().optional(),
        city: z.string().trim().optional(),
        state: z.string().trim().optional(),
        pincode: z.string().trim().optional(),
        country: z.string().trim().default('India')
    }).optional(),
    description: z.string().trim().max(1000).optional(),
    scheduledDate: z.string().datetime(),
    scheduledTime: z.string().trim(),
    images: z.array(z.object({
        url: z.string().url()
    })).min(1).max(5)
})

export const acceptConsultationSchema = z.object({
    consultationId: z.string().regex(/^[0-9a-fA-F]{24}$/)
})

export const rejectConsultationSchema = z.object({
    consultationId: z.string().regex(/^[0-9a-fA-F]{24}$/),
    reason: z.string().trim().optional()
})

export const cancelConsultationSchema = z.object({
    reason: z.string().trim().optional()
})

export const consultationIdSchema = z.object({
    id: z.string().regex(/^[0-9a-fA-F]{24}$/)
})

export const getConsultationsQuerySchema = z.object({
    page: z.string().regex(/^\d+$/).optional(),
    limit: z.string().regex(/^\d+$/).optional(),
    status: z.enum(['pending', 'accepted', 'rejected', 'completed', 'cancelled']).optional(),
    search: z.string().optional()
})

export const getSpecialistConsultationsQuerySchema = z.object({
    page: z.string().regex(/^\d+$/).optional(),
    limit: z.string().regex(/^\d+$/).optional(),
    status: z.enum(['pending', 'accepted', 'rejected', 'completed', 'cancelled']).optional()
})

export const transferConsultationSchema = z.object({
    specialistId: z.string().regex(/^[0-9a-fA-F]{24}$/)
})

