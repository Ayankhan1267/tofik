export const EApplicationEnvironment = Object.freeze({
    PRODUCTION: 'production',
    DEVELOPMENT: 'development'
})

export const EUserRole = Object.freeze({
    ADMIN: 'admin',
    USER: 'user',
    SKIN_SPECIALIST: 'skin-specialist',
    SITE_ADMIN: 'site-admin',
    CATALOG_MANAGER: 'catalog-manager',
    CONTENT_MANAGER: 'content-manager',
    MARKETING_MANAGER: 'marketing-manager',
    ORDERS_SUPPORT: 'orders-support',
    FINANCE: 'finance',
    INVENTORY_OPS: 'inventory-ops',
    EXTERNAL_AUDITOR: 'external-auditor'
})

export const EProductCategory = Object.freeze({
    FACE_OIL: 'face-oil',
    SERUM: 'serum',
    MOISTURIZER: 'moisturizer',
    CLEANSER: 'cleanser',
    SUNSCREEN: 'sunscreen',
    MASK: 'mask',
    TONER: 'toner',
    COMBOS: 'combos',
    OTHER: 'other'
})

export const ESkinType = Object.freeze({
    OILY: 'oily',
    DRY: 'dry',
    COMBINATION: 'combination',
    SENSITIVE: 'sensitive',
    NORMAL: 'normal',
    ACNE_PRONE: 'acne-prone',
    MATURE: 'mature'
})

export const ESkinConcerns = Object.freeze({
    AGING: 'aging',
    ACNE: 'acne',
    DRYNESS: 'dryness',
    PIGMENTATION: 'pigmentation',
    DULLNESS: 'dullness',
    SENSITIVITY: 'sensitivity',
    PORES: 'pores',
    WRINKLES: 'wrinkles'
})

export const EProductStatus = Object.freeze({
    ACTIVE: 'active',
    INACTIVE: 'inactive',
    DISCONTINUED: 'discontinued',
    COMING_SOON: 'coming-soon'
})

export const EProductBadge = Object.freeze({
    BESTSELLER: 'bestseller',
    NEW_ARRIVAL: 'new-arrival',
    LIMITED_EDITION: 'limited-edition',
    EDITOR_CHOICE: 'editor-choice',
    CUSTOMER_FAVORITE: 'customer-favorite',
    TRENDING: 'trending'
})

export const ESubscriptionInterval = Object.freeze({
    WEEKLY: 'weekly',
    BI_WEEKLY: 'bi-weekly',
    MONTHLY: 'monthly',
    BI_MONTHLY: 'bi-monthly',
    QUARTERLY: 'quarterly'
})

export const ECurrency = Object.freeze({
    INR: 'INR',
    USD: 'USD',
    EUR: 'EUR'
})

export const EOrderStatus = {
    PENDING: 'pending',
    CONFIRMED: 'confirmed',
    PROCESSING: 'processing',
    SHIPPED: 'shipped',
    DELIVERED: 'delivered',
    CANCELLED: 'cancelled',
    REFUNDED: 'refunded',
    RETURNED: 'returned'
}

export const EPaymentStatus = {
    PENDING: 'pending',
    SUCCESS: 'success',
    FAILED: 'failed',
    REFUNDED: 'refunded',
    PARTIAL_REFUND: 'partial_refund'
}

export const EPaymentMethod = {
    RAZORPAY: 'razorpay',
    COD: 'cod',
    UPI: 'upi',
    CARD: 'card',
    NET_BANKING: 'net_banking',
    WALLET: 'wallet'
}

export const EConsultationStatus = Object.freeze({
    PENDING: 'pending',
    ACCEPTED: 'accepted',
    REJECTED: 'rejected',
    COMPLETED: 'completed',
    CANCELLED: 'cancelled'
})

export const ESessionStatus = Object.freeze({
    SCHEDULED: 'scheduled',
    IN_PROGRESS: 'in_progress',
    COMPLETED: 'completed',
    CANCELLED: 'cancelled',
    NO_SHOW: 'no_show'
})

export const EPayoutStatus = Object.freeze({
    PENDING: 'pending',
    APPROVED: 'approved',
    PAID: 'paid',
    REJECTED: 'rejected'
})

export const EStressLevel = Object.freeze({
    LOW: 'low',
    MODERATE: 'moderate',
    HIGH: 'high'
})

export const EIntakeLevel = Object.freeze({
    LOW: 'low',
    MODERATE: 'moderate',
    HIGH: 'high',
    VERY_HIGH: 'very_high'
})
