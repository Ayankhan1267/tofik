import { z } from 'zod'

const routineStepSchema = z.object({
    step: z.number(),
    productType: z.string().trim(),
    description: z.string().trim().optional(),
    recommendedProduct: z.string().regex(/^[0-9a-fA-F]{24}$/).optional()
})

export const updateSkinDataSchema = z.object({
    skinType: z.enum(['oily', 'dry', 'combination', 'sensitive', 'normal', 'acne-prone', 'mature']).optional(),
    skinConcerns: z.array(z.enum(['aging', 'acne', 'dryness', 'pigmentation', 'dullness', 'sensitivity', 'pores', 'wrinkles'])).optional(),
    currentSkincare: z.string().trim().optional(),
    allergies: z.string().trim().optional(),
    skinGoals: z.string().trim().optional(),
    diet: z.string().trim().optional(),
    waterIntake: z.string().trim().optional(),
    stressLevel: z.enum(['low', 'moderate', 'high']).optional(),
    junkIntake: z.enum(['low', 'moderate', 'high', 'very_high']).optional(),
    sugarIntake: z.enum(['low', 'moderate', 'high', 'very_high']).optional(),
    customFields: z.array(z.object({
        key: z.string().trim().min(1),
        value: z.string().trim()
    })).optional()
})

export const updateSkinRoutineSchema = z.object({
    morning: z.array(routineStepSchema).optional(),
    evening: z.array(routineStepSchema).optional(),
    night: z.array(routineStepSchema).optional()
})

export const skinProfileIdSchema = z.object({
    id: z.string().regex(/^[0-9a-fA-F]{24}$/)
})

export const generateAIRecommendationsSchema = z.object({
    userId: z.string().regex(/^[0-9a-fA-F]{24}$/)
})
