import { EUserRole } from './application.js'

export const EPermission = Object.freeze({
    DASHBOARD_READ: 'dashboard:read',

    PRODUCTS_CREATE: 'products:create',
    PRODUCTS_READ: 'products:read',
    PRODUCTS_UPDATE: 'products:update',
    PRODUCTS_DELETE: 'products:delete',
    PRODUCTS_BULK_UPDATE: 'products:bulk_update',
    PRODUCTS_MANAGE_STOCK: 'products:manage_stock',

    ORDERS_READ: 'orders:read',
    ORDERS_UPDATE: 'orders:update',
    ORDERS_CANCEL: 'orders:cancel',
    ORDERS_REFUND: 'orders:refund',
    ORDERS_MANAGE_SHIPPING: 'orders:manage_shipping',

    CUSTOMERS_READ: 'customers:read',
    CUSTOMERS_UPDATE: 'customers:update',

    COUPONS_CREATE: 'coupons:create',
    COUPONS_READ: 'coupons:read',
    COUPONS_UPDATE: 'coupons:update',
    COUPONS_DELETE: 'coupons:delete',

    BANNERS_CREATE: 'banners:create',
    BANNERS_READ: 'banners:read',
    BANNERS_UPDATE: 'banners:update',
    BANNERS_DELETE: 'banners:delete',

    CONTENT_CREATE: 'content:create',
    CONTENT_READ: 'content:read',
    CONTENT_UPDATE: 'content:update',
    CONTENT_DELETE: 'content:delete',

    ANALYTICS_READ: 'analytics:read',
    REPORTS_READ: 'reports:read',

    INVENTORY_READ: 'inventory:read',
    INVENTORY_UPDATE: 'inventory:update',

    FINANCE_READ: 'finance:read',
    FINANCE_RECONCILIATION: 'finance:reconciliation',
    FINANCE_TAXES: 'finance:taxes',
    FINANCE_INVOICING: 'finance:invoicing',
    FINANCE_PAYOUTS: 'finance:payouts',

    REVIEWS_READ: 'reviews:read',
    REVIEWS_DELETE: 'reviews:delete',

    TEAM_CREATE: 'team:create',
    TEAM_READ: 'team:read',
    TEAM_UPDATE: 'team:update',
    TEAM_DELETE: 'team:delete',

    SETTINGS_READ: 'settings:read',
    SETTINGS_UPDATE: 'settings:update',

    SPECIALISTS_CREATE: 'specialists:create',
    SPECIALISTS_READ: 'specialists:read',
    SPECIALISTS_UPDATE: 'specialists:update',
    SPECIALISTS_DELETE: 'specialists:delete',

    CONSULTATIONS_READ: 'consultations:read',
    CONSULTATIONS_UPDATE: 'consultations:update',
    CONSULTATIONS_DELETE: 'consultations:delete',

    SESSIONS_READ: 'sessions:read',
    SESSIONS_MANAGE: 'sessions:manage',

    PAYOUTS_READ: 'payouts:read',
    PAYOUTS_APPROVE: 'payouts:approve',
    PAYOUTS_REJECT: 'payouts:reject',

    SKIN_PROFILES_READ: 'skin-profiles:read',
    SKIN_PROFILES_UPDATE: 'skin-profiles:update',

    CONSULTATION_SETTINGS_READ: 'consultation-settings:read',
    CONSULTATION_SETTINGS_UPDATE: 'consultation-settings:update'
})

export const ROLE_PERMISSIONS = Object.freeze({
    [EUserRole.ADMIN]: Object.values(EPermission),

    [EUserRole.SITE_ADMIN]: [
        EPermission.DASHBOARD_READ,
        EPermission.PRODUCTS_CREATE,
        EPermission.PRODUCTS_READ,
        EPermission.PRODUCTS_UPDATE,
        EPermission.PRODUCTS_DELETE,
        EPermission.PRODUCTS_BULK_UPDATE,
        EPermission.PRODUCTS_MANAGE_STOCK,
        EPermission.ORDERS_READ,
        EPermission.ORDERS_UPDATE,
        EPermission.ORDERS_CANCEL,
        EPermission.ORDERS_MANAGE_SHIPPING,
        EPermission.CUSTOMERS_READ,
        EPermission.COUPONS_CREATE,
        EPermission.COUPONS_READ,
        EPermission.COUPONS_UPDATE,
        EPermission.COUPONS_DELETE,
        EPermission.BANNERS_CREATE,
        EPermission.BANNERS_READ,
        EPermission.BANNERS_UPDATE,
        EPermission.BANNERS_DELETE,
        EPermission.CONTENT_CREATE,
        EPermission.CONTENT_READ,
        EPermission.CONTENT_UPDATE,
        EPermission.CONTENT_DELETE,
        EPermission.ANALYTICS_READ,
        EPermission.INVENTORY_READ,
        EPermission.INVENTORY_UPDATE,
        EPermission.REVIEWS_READ,
        EPermission.REVIEWS_DELETE,
        EPermission.SPECIALISTS_CREATE,
        EPermission.SPECIALISTS_READ,
        EPermission.SPECIALISTS_UPDATE,
        EPermission.SPECIALISTS_DELETE,
        EPermission.CONSULTATIONS_READ,
        EPermission.CONSULTATIONS_UPDATE,
        EPermission.SESSIONS_READ,
        EPermission.PAYOUTS_READ,
        EPermission.PAYOUTS_APPROVE,
        EPermission.PAYOUTS_REJECT,
        EPermission.SKIN_PROFILES_READ,
        EPermission.CONSULTATION_SETTINGS_READ,
        EPermission.CONSULTATION_SETTINGS_UPDATE
    ],

    [EUserRole.CATALOG_MANAGER]: [
        EPermission.PRODUCTS_CREATE,
        EPermission.PRODUCTS_READ,
        EPermission.PRODUCTS_UPDATE,
        EPermission.PRODUCTS_DELETE,
        EPermission.PRODUCTS_BULK_UPDATE,
        EPermission.PRODUCTS_MANAGE_STOCK,
        EPermission.INVENTORY_READ,
        EPermission.INVENTORY_UPDATE,
        EPermission.ANALYTICS_READ
    ],

    [EUserRole.CONTENT_MANAGER]: [
        EPermission.CONTENT_CREATE,
        EPermission.CONTENT_READ,
        EPermission.CONTENT_UPDATE,
        EPermission.CONTENT_DELETE,
        EPermission.BANNERS_CREATE,
        EPermission.BANNERS_READ,
        EPermission.BANNERS_UPDATE,
        EPermission.BANNERS_DELETE,
        EPermission.REVIEWS_READ
    ],

    [EUserRole.MARKETING_MANAGER]: [
        EPermission.COUPONS_CREATE,
        EPermission.COUPONS_READ,
        EPermission.COUPONS_UPDATE,
        EPermission.COUPONS_DELETE,
        EPermission.BANNERS_CREATE,
        EPermission.BANNERS_READ,
        EPermission.BANNERS_UPDATE,
        EPermission.BANNERS_DELETE,
        EPermission.ANALYTICS_READ,
        EPermission.CUSTOMERS_READ
    ],

    [EUserRole.ORDERS_SUPPORT]: [
        EPermission.ORDERS_READ,
        EPermission.ORDERS_UPDATE,
        EPermission.ORDERS_CANCEL,
        EPermission.ORDERS_REFUND,
        EPermission.ORDERS_MANAGE_SHIPPING,
        EPermission.CUSTOMERS_READ,
        EPermission.CUSTOMERS_UPDATE,
        EPermission.PRODUCTS_READ
    ],

    [EUserRole.FINANCE]: [
        EPermission.FINANCE_READ,
        EPermission.FINANCE_RECONCILIATION,
        EPermission.FINANCE_TAXES,
        EPermission.FINANCE_INVOICING,
        EPermission.FINANCE_PAYOUTS,
        EPermission.ORDERS_READ,
        EPermission.ORDERS_REFUND,
        EPermission.ANALYTICS_READ,
        EPermission.REPORTS_READ
    ],

    [EUserRole.INVENTORY_OPS]: [
        EPermission.PRODUCTS_READ,
        EPermission.PRODUCTS_UPDATE,
        EPermission.PRODUCTS_MANAGE_STOCK,
        EPermission.INVENTORY_READ,
        EPermission.INVENTORY_UPDATE,
        EPermission.ANALYTICS_READ
    ],

    [EUserRole.EXTERNAL_AUDITOR]: [
        EPermission.ORDERS_READ,
        EPermission.PRODUCTS_READ,
        EPermission.CUSTOMERS_READ,
        EPermission.ANALYTICS_READ,
        EPermission.REPORTS_READ,
        EPermission.FINANCE_READ,
        EPermission.INVENTORY_READ
    ],

    [EUserRole.USER]: [],

    [EUserRole.SKIN_SPECIALIST]: [
        EPermission.CONSULTATIONS_READ,
        EPermission.CONSULTATIONS_UPDATE,
        EPermission.SESSIONS_READ,
        EPermission.SESSIONS_MANAGE,
        EPermission.SKIN_PROFILES_READ,
        EPermission.SKIN_PROFILES_UPDATE,
        EPermission.PAYOUTS_READ
    ]
})

export const hasPermission = (userRole, permission) => {
    const permissions = ROLE_PERMISSIONS[userRole] || []
    return permissions.includes(permission)
}

export const hasAnyPermission = (userRole, permissionList) => {
    return permissionList.some(permission => hasPermission(userRole, permission))
}

export const getRolePermissions = (userRole) => {
    return ROLE_PERMISSIONS[userRole] || []
}

export const ADMIN_ROLES = [
    EUserRole.ADMIN,
    EUserRole.SITE_ADMIN,
    EUserRole.CATALOG_MANAGER,
    EUserRole.CONTENT_MANAGER,
    EUserRole.MARKETING_MANAGER,
    EUserRole.ORDERS_SUPPORT,
    EUserRole.FINANCE,
    EUserRole.INVENTORY_OPS,
    EUserRole.EXTERNAL_AUDITOR
]

export const isAdminRole = (role) => {
    return ADMIN_ROLES.includes(role)
}