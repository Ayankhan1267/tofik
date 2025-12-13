import { z } from 'zod'

export const createPayoutRequestSchema = z.object({
    amount: z.number().min(100),
    paymentMethod: z.enum(['upi', 'bank_transfer']),
    upiDetails: z.object({
        upiId: z.string().trim(),
        name: z.string().trim()
    }).optional(),
    bankDetails: z.object({
        accountNumber: z.string().trim(),
        ifscCode: z.string().trim().toUpperCase(),
        accountHolderName: z.string().trim(),
        bankName: z.string().trim(),
        branchName: z.string().trim().optional()
    }).optional()
}).refine((data) => {
    if (data.paymentMethod === 'upi') {
        return !!data.upiDetails
    } else if (data.paymentMethod === 'bank_transfer') {
        return !!data.bankDetails
    }
    return false
}, {
    message: 'Payment details required based on payment method'
})

export const approvePayoutSchema = z.object({
    transactionId: z.string().trim().optional()
})

export const rejectPayoutSchema = z.object({
    reason: z.string().trim()
})

export const payoutIdSchema = z.object({
    id: z.string().regex(/^[0-9a-fA-F]{24}$/)
})

export const getPayoutsQuerySchema = z.object({
    page: z.string().regex(/^\d+$/).optional(),
    limit: z.string().regex(/^\d+$/).optional(),
    status: z.enum(['pending', 'approved', 'paid', 'rejected']).optional(),
    specialistId: z.string().regex(/^[0-9a-fA-F]{24}$/).optional()
})
