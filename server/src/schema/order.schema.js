import { z } from "zod";
import { EOrderStatus, EPaymentMethod, EPaymentStatus, ESubscriptionInterval } from '../constant/application.js';

const orderItemSchema = z.object({
  productId: z.string()
    .regex(/^[0-9a-fA-F]{24}$/, "Invalid product ID format"),
  variantId: z.string()
    .regex(/^[0-9a-fA-F]{24}$/, "Invalid variant ID format"),
  quantity: z.number()
    .int("Quantity must be an integer")
    .min(1, "Quantity must be at least 1")
    .max(10, "Maximum quantity per item is 10")
});

const subscriptionSchema = z.object({
  interval: z.enum(Object.values(ESubscriptionInterval)),
  discount: z.number()
    .min(0, "Discount cannot be negative")
    .max(100, "Discount cannot exceed 100%")
    .optional()
});

const shippingAddressSchema = z.object({
  useExisting: z.boolean().default(false),
  addressId: z.string()
    .regex(/^[0-9a-fA-F]{24}$/, "Invalid address ID format")
    .optional(),
  street: z.string()
    .min(1, "Street is required")
    .max(200, "Street cannot exceed 200 characters")
    .optional(),
  city: z.string()
    .min(1, "City is required")
    .max(100, "City cannot exceed 100 characters")
    .optional(),
  state: z.string()
    .min(1, "State is required")
    .max(100, "State cannot exceed 100 characters")
    .optional(),
  pincode: z.string()
    .regex(/^\d{6}$/, "Please enter a valid 6-digit pincode")
    .optional(),
  country: z.string()
    .default("India")
    .optional(),
  contactName: z.string()
    .min(1, "Contact name is required")
    .max(100, "Contact name cannot exceed 100 characters")
    .optional(),
  contactPhone: z.string()
    .regex(/^\+?[1-9]\d{1,14}$/, "Please enter a valid phone number")
    .optional(),
  deliveryInstructions: z.string()
    .max(500, "Delivery instructions cannot exceed 500 characters")
    .optional(),
  landmark: z.string()
    .max(200, "Landmark cannot exceed 200 characters")
    .optional(),
  additionalInfo: z.object({
    contactName: z.string().optional(),
    contactPhone: z.string().optional(),
    deliveryInstructions: z.string().optional(),
    landmark: z.string().optional()
  }).optional()
}).refine(data => {
  if (data.useExisting) {
    return data.addressId !== undefined;
  } else {
    return data.street && data.city && data.state && data.pincode && data.contactName && data.contactPhone;
  }
}, {
  message: "Either provide addressId for existing address or complete new address details",
  path: ["useExisting"]
});

export const createOrderSchema = z.object({
  items: z.array(orderItemSchema)
    .min(1, "At least one item is required")
    .max(10, "Maximum 10 items per order"),
  type: z.enum(['one_time', 'subscription']),
  subscription: subscriptionSchema.optional(),
  shippingAddress: shippingAddressSchema,
  couponCode: z.string()
    .min(3, "Coupon code must be at least 3 characters")
    .max(20, "Coupon code cannot exceed 20 characters")
    .optional(),
  paymentMethod: z.enum(Object.values(EPaymentMethod))
    .default(EPaymentMethod.RAZORPAY),
  notes: z.object({
    customer: z.string()
      .max(500, "Customer notes cannot exceed 500 characters")
      .optional()
  }).optional()
}).refine(data => {
  if (data.type === 'subscription') {
    return data.subscription !== undefined;
  }
  return true;
}, {
  message: "Subscription details are required for subscription orders",
  path: ["subscription"]
});

export const verifyPaymentSchema = z.object({
  orderId: z.string()
    .regex(/^[0-9a-fA-F]{24}$/, "Invalid order ID format"),
  razorpayPaymentId: z.string()
    .min(1, "Razorpay payment ID is required"),
  razorpaySignature: z.string()
    .min(1, "Razorpay signature is required")
});

export const getOrdersQuerySchema = z.object({
  page: z.string()
    .regex(/^\d+$/, "Page must be a number")
    .transform(Number)
    .refine(val => val > 0, "Page must be greater than 0")
    .default("1"),
  limit: z.string()
    .regex(/^\d+$/, "Limit must be a number")
    .transform(Number)
    .refine(val => val > 0 && val <= 50, "Limit must be between 1 and 50")
    .default("10"),
  status: z.enum(Object.values(EOrderStatus))
    .optional(),
  type: z.enum(['one_time', 'subscription'])
    .optional()
});

export const orderIdSchema = z.object({
  id: z.string()
    .regex(/^[0-9a-fA-F]{24}$/, "Invalid order ID format")
});

export const cancelOrderSchema = z.object({
  reason: z.string()
    .min(1, "Cancellation reason is required")
    .max(500, "Reason cannot exceed 500 characters")
});

export const getSubscriptionsQuerySchema = z.object({
  page: z.string()
    .regex(/^\d+$/, "Page must be a number")
    .transform(Number)
    .refine(val => val > 0, "Page must be greater than 0")
    .default("1"),
  limit: z.string()
    .regex(/^\d+$/, "Limit must be a number")
    .transform(Number)
    .refine(val => val > 0 && val <= 50, "Limit must be between 1 and 50")
    .default("10"),
  status: z.enum(['active', 'paused', 'all'])
    .default('all')
});

export const pauseSubscriptionSchema = z.object({
  reason: z.string()
    .min(1, "Pause reason is required")
    .max(500, "Reason cannot exceed 500 characters")
});


export const getAdminOrdersQuerySchema = z.object({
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
  status: z.enum(Object.values(EOrderStatus))
    .optional(),
  type: z.enum(['one_time', 'subscription'])
    .optional(),
  paymentStatus: z.enum(Object.values(EPaymentStatus))
    .optional(),
  search: z.string()
    .max(100, "Search query cannot exceed 100 characters")
    .optional(),
  sortBy: z.enum(['createdAt', 'orderNumber', 'total', 'status'])
    .default('createdAt'),
  sortOrder: z.enum(['asc', 'desc'])
    .default('desc'),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  productId: z.string()
    .regex(/^[0-9a-fA-F]{24}$/, "Invalid product ID format")
    .optional(),
  customerId: z.string()
    .regex(/^[0-9a-fA-F]{24}$/, "Invalid customer ID format")
    .optional(),
  source: z.enum(['website', 'admin', 'skin-specialist'])
    .optional()
});

export const updateOrderStatusSchema = z.object({
  status: z.enum(Object.values(EOrderStatus)),
  notes: z.string()
    .max(1000, "Notes cannot exceed 1000 characters")
    .optional()
});

export const updateShippingDetailsSchema = z.object({
  trackingNumber: z.string()
    .min(1, "Tracking number is required")
    .max(100, "Tracking number cannot exceed 100 characters")
    .optional(),
  carrier: z.string()
    .max(100, "Carrier name cannot exceed 100 characters")
    .optional(),
  estimatedDeliveryDate: z.string()
    .datetime("Invalid delivery date format")
    .optional()
});

export const adminCancelOrderSchema = z.object({
  reason: z.string()
    .min(1, "Cancellation reason is required")
    .max(500, "Reason cannot exceed 500 characters"),
  processRefund: z.boolean()
    .default(false)
});

export const processRefundSchema = z.object({
  refundAmount: z.number()
    .positive("Refund amount must be positive")
    .optional(),
  reason: z.string()
    .min(1, "Refund reason is required")
    .max(500, "Reason cannot exceed 500 characters"),
  refundId: z.string()
    .max(100, "Refund ID cannot exceed 100 characters")
    .optional()
});

export const bulkUpdateOrdersSchema = z.object({
  orderIds: z.array(z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid order ID format"))
    .min(1, "At least one order ID is required")
    .max(100, "Cannot update more than 100 orders at once"),
  updates: z.object({
    status: z.enum(Object.values(EOrderStatus)).optional(),
    'notes.internal': z.string()
      .max(1000, "Internal notes cannot exceed 1000 characters")
      .optional()
  })
});

export const getAnalyticsQuerySchema = z.object({
  startDate: z.string()
    .datetime("Invalid start date format")
    .optional(),
  endDate: z.string()
    .datetime("Invalid end date format")
    .optional()
});

export const getAdminSubscriptionsQuerySchema = z.object({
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
  status: z.enum(['active', 'paused', 'all'])
    .default('all'),
  search: z.string()
    .max(100, "Search query cannot exceed 100 characters")
    .optional(),
  sortBy: z.enum(['createdAt', 'nextDeliveryDate', 'deliveryCount'])
    .default('createdAt'),
  sortOrder: z.enum(['asc', 'desc'])
    .default('desc')
});

export const getDueSubscriptionsQuerySchema = z.object({
  date: z.string()
    .datetime("Invalid date format")
    .optional()
});

export const subscriptionIdSchema = z.object({
  subscriptionId: z.string()
    .regex(/^[0-9a-fA-F]{24}$/, "Invalid subscription ID format")
});


export const trackOrderSchema = z.object({
  orderId: z.string().refine((val) => /^[0-9a-fA-F]{24}$/.test(val), {
    message: 'Invalid order ID format',
  }),
});