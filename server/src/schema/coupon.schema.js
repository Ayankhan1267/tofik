import { z } from "zod";
import { ECurrency } from '../constant/application.js';

const userRestrictionSchema = z.object({
  newUsersOnly: z.boolean().default(false),
  specificUsers: z.array(z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid user ID format"))
    .max(1000, "Cannot restrict to more than 1000 users")
    .optional()
});

export const createCouponSchema = z.object({
  name: z.string()
    .min(1, "Coupon name is required")
    .max(100, "Coupon name cannot exceed 100 characters")
    .trim(),
  code: z.string()
    .min(3, "Coupon code must be at least 3 characters")
    .max(20, "Coupon code cannot exceed 20 characters")
    .regex(/^[A-Z0-9_-]+$/, "Coupon code must contain only uppercase letters, numbers, underscores, and hyphens")
    .trim(),
  discount: z.number()
    .positive("Discount must be positive")
    .max(100000, "Discount cannot exceed 100,000"),
  discountType: z.enum(['percentage', 'fixed'], {
    errorMap: () => ({ message: "Discount type must be either 'percentage' or 'fixed'" })
  }),
  minimumAmount: z.number()
    .min(0, "Minimum amount cannot be negative")
    .default(0),
  maximumDiscount: z.number()
    .positive("Maximum discount must be positive")
    .optional(),
  startDate: z.string()
    .datetime("Invalid start date format")
    .transform(date => new Date(date)),
  expiryDate: z.string()
    .datetime("Invalid expiry date format")
    .transform(date => new Date(date)),
  usageLimit: z.number()
    .int("Usage limit must be an integer")
    .positive("Usage limit must be positive")
    .max(1000000, "Usage limit cannot exceed 1,000,000")
    .optional(),
  applicableProducts: z.array(z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid product ID format"))
    .max(1000, "Cannot apply to more than 1000 products")
    .optional(),
  excludedProducts: z.array(z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid product ID format"))
    .max(1000, "Cannot exclude more than 1000 products")
    .optional(),
  userRestrictions: userRestrictionSchema.optional(),
  description: z.string()
    .max(500, "Description cannot exceed 500 characters")
    .trim()
    .optional(),
  isActive: z.boolean().default(true),
  isVisible: z.boolean().default(true)
}).refine(data => {
  return new Date(data.expiryDate) > new Date(data.startDate);
}, {
  message: "Expiry date must be after start date",
  path: ["expiryDate"]
}).refine(data => {
  if (data.discountType === 'percentage' && data.discount > 100) {
    return false;
  }
  return true;
}, {
  message: "Percentage discount cannot exceed 100%",
  path: ["discount"]
}).refine(data => {
  if (data.discountType === 'percentage' && data.maximumDiscount && data.maximumDiscount <= 0) {
    return false;
  }
  return true;
}, {
  message: "Maximum discount must be positive for percentage discounts",
  path: ["maximumDiscount"]
});

export const updateCouponSchema = z.object({
  name: z.string()
    .min(1, "Coupon name is required")
    .max(100, "Coupon name cannot exceed 100 characters")
    .trim()
    .optional(),
  discount: z.number()
    .positive("Discount must be positive")
    .max(100000, "Discount cannot exceed 100,000")
    .optional(),
  discountType: z.enum(['percentage', 'fixed'])
    .optional(),
  minimumAmount: z.number()
    .min(0, "Minimum amount cannot be negative")
    .optional(),
  maximumDiscount: z.number()
    .positive("Maximum discount must be positive")
    .optional(),
  startDate: z.string()
    .datetime("Invalid start date format")
    .transform(date => new Date(date))
    .optional(),
  expiryDate: z.string()
    .datetime("Invalid expiry date format")
    .transform(date => new Date(date))
    .optional(),
  usageLimit: z.number()
    .int("Usage limit must be an integer")
    .positive("Usage limit must be positive")
    .max(1000000, "Usage limit cannot exceed 1,000,000")
    .optional(),
  applicableProducts: z.array(z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid product ID format"))
    .max(1000, "Cannot apply to more than 1000 products")
    .optional(),
  
  excludedProducts: z.array(z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid product ID format"))
    .max(1000, "Cannot exclude more than 1000 products")
    .optional(),
  userRestrictions: userRestrictionSchema.optional(),
  description: z.string()
    .max(500, "Description cannot exceed 500 characters")
    .trim()
    .optional(),
  isActive: z.boolean().optional(),
  isVisible: z.boolean().optional()
}).refine(data => {
  if (data.startDate && data.expiryDate) {
    return new Date(data.expiryDate) > new Date(data.startDate);
  }
  return true;
}, {
  message: "Expiry date must be after start date",
  path: ["expiryDate"]
}).refine(data => {
  if (data.discountType === 'percentage' && data.discount && data.discount > 100) {
    return false;
  }
  return true;
}, {
  message: "Percentage discount cannot exceed 100%",
  path: ["discount"]
});

export const getCouponsQuerySchema = z.object({
  page: z.string()
    .regex(/^\d+$/, "Page must be a number")
    .transform(Number)
    .refine(val => val > 0, "Page must be greater than 0")
    .default("1"),
  limit: z.string()
    .regex(/^\d+$/, "Limit must be a number")
    .transform(Number)
    .refine(val => val > 0 && val <= 100, "Limit must be between 1 and 100")
    .default("20"),
  isActive: z.string()
    .transform(val => val === 'true')
    .optional(),
  discountType: z.enum(['percentage', 'fixed'])
    .optional(),
  search: z.string()
    .max(100, "Search query cannot exceed 100 characters")
    .optional(),
  sortBy: z.enum(['name', 'code', 'discount', 'expiryDate', 'createdAt', 'usedCount'])
    .default('createdAt'),
  sortOrder: z.enum(['asc', 'desc'])
    .default('desc'),
  status: z.enum(['active', 'expired', 'inactive', 'all'])
    .default('all')
});

export const couponIdSchema = z.object({
  id: z.string()
    .regex(/^[0-9a-fA-F]{24}$/, "Invalid coupon ID format")
});

export const applyCouponSchema = z.object({
  code: z.string()
    .min(1, "Coupon code is required")
    .trim()
    .toUpperCase(),
  orderAmount: z.number()
    .positive("Order amount must be positive"),
  userId: z.string()
    .regex(/^[0-9a-fA-F]{24}$/, "Invalid user ID format")
    .optional(),
  productIds: z.array(z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid product ID format"))
    .min(1, "At least one product is required")
    .optional()
});

export const validateCouponSchema = z.object({
  code: z.string()
    .min(1, "Coupon code is required")
    .trim()
    .toUpperCase()
});

export const bulkUpdateCouponsSchema = z.object({
  couponIds: z.array(z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid coupon ID format"))
    .min(1, "At least one coupon ID is required")
    .max(100, "Cannot update more than 100 coupons at once"),
  updates: z.object({
    isActive: z.boolean().optional(),
    expiryDate: z.string()
      .datetime("Invalid expiry date format")
      .transform(date => new Date(date))
      .optional()
  })
});