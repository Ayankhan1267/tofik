import { z } from 'zod';

export const createReviewSchema = z.object({
    productId: z.string().refine((val) => /^[0-9a-fA-F]{24}$/.test(val), {
        message: 'Invalid product ID format',
    }),
    orderId: z.string().refine((val) => /^[0-9a-fA-F]{24}$/.test(val), {
        message: 'Invalid order ID format',
    }).optional(),
    review: z.string().min(1, 'Review content is required').max(500, 'Review cannot exceed 500 characters'),
    rating: z.number().int().min(1, 'Rating must be at least 1').max(5, 'Rating cannot exceed 5'),
});

export const updateReviewSchema = z.object({
    review: z.string().min(1, 'Review content is required').max(500, 'Review cannot exceed 500 characters').optional(),
    rating: z.number().int().min(1, 'Rating must be at least 1').max(5, 'Rating cannot exceed 5').optional(),
});

export const reviewIdSchema = z.object({
    reviewId: z.string().refine((val) => /^[0-9a-fA-F]{24}$/.test(val), {
        message: 'Invalid review ID format',
    }),
});

export const getReviewsQuerySchema = z.object({
    page: z.string().regex(/^\d+$/).optional().default('1').transform(Number),
    limit: z.string().regex(/^\d+$/).optional().default('10').transform(Number),
    sortBy: z.enum(['rating', 'createdAt']).optional().default('createdAt'),
    sortOrder: z.enum(['asc', 'desc']).optional().default('desc'),
    productId: z.string().refine((val) => /^[0-9a-fA-F]{24}$/.test(val), {
        message: 'Invalid product ID format',
    }).optional(),
    orderId: z.string().refine((val) => /^[0-9a-fA-F]{24}$/.test(val), {
        message: 'Invalid order ID format',
    }).optional(),
    userId: z.string().refine((val) => /^[0-9a-fA-F]{24}$/.test(val), {
        message: 'Invalid user ID format',
    }).optional(),
    rating: z.string().regex(/^[1-5]$/).optional().transform(Number),
    search: z.string().optional(),
});

export const getProductReviewsSchema = z.object({
    productId: z.string().refine((val) => /^[0-9a-fA-F]{24}$/.test(val), {
        message: 'Invalid product ID format',
    }),
    page: z.string().regex(/^\d+$/).optional().default('1').transform(Number),
    limit: z.string().regex(/^\d+$/).optional().default('10').transform(Number),
    sortBy: z.enum(['rating', 'createdAt']).optional().default('createdAt'),
    sortOrder: z.enum(['asc', 'desc']).optional().default('desc'),
    rating: z.string().regex(/^[1-5]$/).optional().transform(Number),
    search: z.string().optional(),
});