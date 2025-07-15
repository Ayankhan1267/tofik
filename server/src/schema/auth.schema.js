import { z } from "zod"

export const loginSchema = z.object({
    phoneNumber: z.string()
        .min(10, "Phone number must be at least 10 digits")
        .max(15, "Phone number cannot exceed 15 digits")
        .regex(/^\+?[1-9]\d{1,14}$/, "Invalid phone number format")
})

export const verifyOtpSchema = z.object({
    phoneNumber: z.string()
        .min(10, "Phone number must be at least 10 digits")
        .max(15, "Phone number cannot exceed 15 digits")
        .regex(/^\+?[1-9]\d{1,14}$/, "Invalid phone number format"),
    otp: z.string()
        .length(6, "OTP must be 6 digits")
        .regex(/^\d{6}$/, "OTP must contain only digits")
})

export const updateProfileSchema = z.object({
    firstName: z.string()
        .min(1, "First name is required")
        .max(50, "First name cannot exceed 50 characters")
        .optional(),
    lastName: z.string()
        .min(1, "Last name is required")
        .max(50, "Last name cannot exceed 50 characters")
        .optional(),
    email: z.string()
        .email("Invalid email format")
        .optional()
})

export const addAddressSchema = z.object({
    type: z.enum(['home', 'work', 'other']).default('home'),
    street: z.string().optional(),
    city: z.string().optional(),
    state: z.string().min(1, "State is required"),
    pincode: z.string()
        .length(6, "Pincode must be 6 digits")
        .regex(/^\d{6}$/, "Pincode must contain only digits"),
    country: z.string().default('India'),
    landmark: z.string().optional(),
    isDefault: z.boolean().default(false)
})

export const updateAddressSchema = z.object({
    type: z.enum(['home', 'work', 'other']).optional(),
    street: z.string().optional(),
    city: z.string().optional(),
    state: z.string().optional(),
    pincode: z.string()
        .length(6, "Pincode must be 6 digits")
        .regex(/^\d{6}$/, "Pincode must contain only digits")
        .optional(),
    country: z.string().optional(),
    landmark: z.string().optional(),
    isDefault: z.boolean().optional()
})