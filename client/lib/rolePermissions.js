export const USER_ROLES = {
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
}

export const PERMISSIONS = {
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

    SPECIALISTS_CREATE: 'specialists:create',
    SPECIALISTS_READ: 'specialists:read',
    SPECIALISTS_UPDATE: 'specialists:update',
    SPECIALISTS_DELETE: 'specialists:delete',

    CONSULTATIONS_READ: 'consultations:read',

    SESSIONS_READ: 'sessions:read',
    SESSIONS_UPDATE: 'sessions:update',

    SETTINGS_READ: 'settings:read',
    SETTINGS_UPDATE: 'settings:update'
}

export const ROLE_PERMISSIONS = {
    [USER_ROLES.ADMIN]: Object.values(PERMISSIONS),
    
    [USER_ROLES.SITE_ADMIN]: [
        PERMISSIONS.DASHBOARD_READ,
        PERMISSIONS.PRODUCTS_CREATE,
        PERMISSIONS.PRODUCTS_READ,
        PERMISSIONS.PRODUCTS_UPDATE,
        PERMISSIONS.PRODUCTS_DELETE,
        PERMISSIONS.PRODUCTS_BULK_UPDATE,
        PERMISSIONS.PRODUCTS_MANAGE_STOCK,
        PERMISSIONS.ORDERS_READ,
        PERMISSIONS.ORDERS_UPDATE,
        PERMISSIONS.ORDERS_CANCEL,
        PERMISSIONS.ORDERS_MANAGE_SHIPPING,
        PERMISSIONS.CUSTOMERS_READ,
        PERMISSIONS.COUPONS_CREATE,
        PERMISSIONS.COUPONS_READ,
        PERMISSIONS.COUPONS_UPDATE,
        PERMISSIONS.COUPONS_DELETE,
        PERMISSIONS.BANNERS_CREATE,
        PERMISSIONS.BANNERS_READ,
        PERMISSIONS.BANNERS_UPDATE,
        PERMISSIONS.BANNERS_DELETE,
        PERMISSIONS.CONTENT_CREATE,
        PERMISSIONS.CONTENT_READ,
        PERMISSIONS.CONTENT_UPDATE,
        PERMISSIONS.CONTENT_DELETE,
        PERMISSIONS.ANALYTICS_READ,
        PERMISSIONS.INVENTORY_READ,
        PERMISSIONS.INVENTORY_UPDATE,
        PERMISSIONS.REVIEWS_READ,
        PERMISSIONS.REVIEWS_DELETE,
        PERMISSIONS.SPECIALISTS_CREATE,
        PERMISSIONS.SPECIALISTS_READ,
        PERMISSIONS.SPECIALISTS_UPDATE,
        PERMISSIONS.SPECIALISTS_DELETE,
        PERMISSIONS.CONSULTATIONS_READ,
        PERMISSIONS.SESSIONS_READ,
        PERMISSIONS.SESSIONS_UPDATE
    ],
    
    [USER_ROLES.CATALOG_MANAGER]: [
        PERMISSIONS.DASHBOARD_READ,
        PERMISSIONS.PRODUCTS_CREATE,
        PERMISSIONS.PRODUCTS_READ,
        PERMISSIONS.PRODUCTS_UPDATE,
        PERMISSIONS.PRODUCTS_DELETE,
        PERMISSIONS.PRODUCTS_BULK_UPDATE,
        PERMISSIONS.PRODUCTS_MANAGE_STOCK,
        PERMISSIONS.INVENTORY_READ,
        PERMISSIONS.INVENTORY_UPDATE,
        PERMISSIONS.ANALYTICS_READ
    ],
    
    [USER_ROLES.CONTENT_MANAGER]: [
        PERMISSIONS.DASHBOARD_READ,
        PERMISSIONS.CONTENT_CREATE,
        PERMISSIONS.CONTENT_READ,
        PERMISSIONS.CONTENT_UPDATE,
        PERMISSIONS.CONTENT_DELETE,
        PERMISSIONS.BANNERS_CREATE,
        PERMISSIONS.BANNERS_READ,
        PERMISSIONS.BANNERS_UPDATE,
        PERMISSIONS.BANNERS_DELETE,
        PERMISSIONS.REVIEWS_READ
    ],
    
    [USER_ROLES.MARKETING_MANAGER]: [
        PERMISSIONS.DASHBOARD_READ,
        PERMISSIONS.COUPONS_CREATE,
        PERMISSIONS.COUPONS_READ,
        PERMISSIONS.COUPONS_UPDATE,
        PERMISSIONS.COUPONS_DELETE,
        PERMISSIONS.BANNERS_CREATE,
        PERMISSIONS.BANNERS_READ,
        PERMISSIONS.BANNERS_UPDATE,
        PERMISSIONS.BANNERS_DELETE,
        PERMISSIONS.ANALYTICS_READ,
        PERMISSIONS.CUSTOMERS_READ
    ],
    
    [USER_ROLES.ORDERS_SUPPORT]: [
        PERMISSIONS.DASHBOARD_READ,
        PERMISSIONS.ORDERS_READ,
        PERMISSIONS.ORDERS_UPDATE,
        PERMISSIONS.ORDERS_CANCEL,
        PERMISSIONS.ORDERS_REFUND,
        PERMISSIONS.ORDERS_MANAGE_SHIPPING,
        PERMISSIONS.CUSTOMERS_READ,
        PERMISSIONS.CUSTOMERS_UPDATE,
        PERMISSIONS.PRODUCTS_READ
    ],
    
    [USER_ROLES.FINANCE]: [
        PERMISSIONS.DASHBOARD_READ,
        PERMISSIONS.FINANCE_READ,
        PERMISSIONS.FINANCE_RECONCILIATION,
        PERMISSIONS.FINANCE_TAXES,
        PERMISSIONS.FINANCE_INVOICING,
        PERMISSIONS.FINANCE_PAYOUTS,
        PERMISSIONS.ORDERS_READ,
        PERMISSIONS.ORDERS_REFUND,
        PERMISSIONS.ANALYTICS_READ,
        PERMISSIONS.REPORTS_READ
    ],
    
    [USER_ROLES.INVENTORY_OPS]: [
        PERMISSIONS.DASHBOARD_READ,
        PERMISSIONS.PRODUCTS_READ,
        PERMISSIONS.PRODUCTS_UPDATE,
        PERMISSIONS.PRODUCTS_MANAGE_STOCK,
        PERMISSIONS.INVENTORY_READ,
        PERMISSIONS.INVENTORY_UPDATE,
        PERMISSIONS.ANALYTICS_READ
    ],
    
    [USER_ROLES.EXTERNAL_AUDITOR]: [
        PERMISSIONS.DASHBOARD_READ,
        PERMISSIONS.ORDERS_READ,
        PERMISSIONS.PRODUCTS_READ,
        PERMISSIONS.CUSTOMERS_READ,
        PERMISSIONS.ANALYTICS_READ,
        PERMISSIONS.REPORTS_READ,
        PERMISSIONS.FINANCE_READ,
        PERMISSIONS.INVENTORY_READ
    ]
}

export const ADMIN_ROLES = [
    USER_ROLES.ADMIN,
    USER_ROLES.SITE_ADMIN,
    USER_ROLES.CATALOG_MANAGER,
    USER_ROLES.CONTENT_MANAGER,
    USER_ROLES.MARKETING_MANAGER,
    USER_ROLES.ORDERS_SUPPORT,
    USER_ROLES.FINANCE,
    USER_ROLES.INVENTORY_OPS,
    USER_ROLES.EXTERNAL_AUDITOR
]

export const hasPermission = (userRole, permission) => {
    if (userRole === USER_ROLES.ADMIN) return true
    const permissions = ROLE_PERMISSIONS[userRole] || []
    return permissions.includes(permission)
}

export const hasAnyPermission = (userRole, permissionList) => {
    if (userRole === USER_ROLES.ADMIN) return true
    return permissionList.some(permission => hasPermission(userRole, permission))
}

export const hasRole = (userRole, requiredRole) => {
    return userRole === requiredRole
}

export const hasAnyRole = (userRole, roleList) => {
    return roleList.includes(userRole)
}

export const isAdminRole = (role) => {
    return ADMIN_ROLES.includes(role)
}

export const canAccessRoute = (userRole, routePermissions) => {
    if (!routePermissions || routePermissions.length === 0) return true
    if (userRole === USER_ROLES.ADMIN) return true
    return hasAnyPermission(userRole, routePermissions)
}

export const ROUTE_PERMISSIONS = {
    '/admin': [PERMISSIONS.DASHBOARD_READ],
    '/admin/products': [PERMISSIONS.PRODUCTS_READ],
    '/admin/products/add': [PERMISSIONS.PRODUCTS_CREATE],
    '/admin/orders': [PERMISSIONS.ORDERS_READ],
    '/admin/customers': [PERMISSIONS.CUSTOMERS_READ],
    '/admin/reviews': [PERMISSIONS.REVIEWS_READ],
    '/admin/coupons': [PERMISSIONS.COUPONS_READ],
    '/admin/analytics': [PERMISSIONS.ANALYTICS_READ],
    '/admin/inventory': [PERMISSIONS.INVENTORY_READ],
    '/admin/banners': [PERMISSIONS.BANNERS_READ],
    '/admin/team': [PERMISSIONS.TEAM_READ],
    '/admin/specialists': [PERMISSIONS.SPECIALISTS_READ],
    '/admin/specialists/add': [PERMISSIONS.SPECIALISTS_CREATE],
    '/admin/sessions': [PERMISSIONS.SESSIONS_READ]
}