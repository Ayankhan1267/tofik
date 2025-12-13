import { z } from 'zod'

export const createSpecialistSchema = z.object({
    name: z.string().trim().min(1).max(100),
    email: z.string().email().toLowerCase(),
    phoneNumber: z.string().trim().min(10).max(15),
    profilePhoto: z.string().url().optional(),
    commissionPercentage: z.number().min(0).max(100).default(0)
})

export const updateSpecialistSchema = z.object({
    name: z.string().trim().min(1).max(100).optional(),
    email: z.string().email().toLowerCase().optional(),
    phoneNumber: z.string().trim().min(10).max(15).optional(),
    profilePhoto: z.string().url().optional(),
    commissionPercentage: z.number().min(0).max(100).optional(),
    isActive: z.boolean().optional()
})

export const specialistIdSchema = z.object({
    id: z.string().regex(/^[0-9a-fA-F]{24}$/)
})

export const getSpecialistsQuerySchema = z.object({
    page: z.string().regex(/^\d+$/).optional(),
    limit: z.string().regex(/^\d+$/).optional(),
    isActive: z.enum(['true', 'false']).optional(),
    search: z.string().optional()
})
