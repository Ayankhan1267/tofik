import { z } from 'zod';

export const getPincodeSchema = z.object({
    pincode: z.string().regex(/^\d{6}$/, 'Pincode must be a 6-digit number'),
});
