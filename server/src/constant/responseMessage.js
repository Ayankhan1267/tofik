export default {
    SUCCESS: 'The operation has been successful',
    CREATED: 'The resource has been created successfully',
    UPDATED: 'The resource has been updated successfully',
    DELETED: 'The resource has been deleted successfully',

    SERVICE: (service) => `${service} service is running.`,

    AUTH: {
        UNAUTHORIZED: 'Unauthorized access',
        INVALID_OTP: 'Invalid OTP',
        OTP_SENT: 'OTP sent successfully',
        ALREADY_EXIST: (type, value) => `${type} with ${value} already exists`,

        LOGIN_SUCCESS: 'Login successful',
        LOGIN_FAILED: 'Invalid email or password',
        FORBIDDEN: 'You do not have permission to perform this action',
        TOKEN_EXPIRED: 'Authentication token has expired',
        TOKEN_INVALID: 'Authentication token is invalid',
        INVALID_PHONE_NUMBER: 'Invalid phone number provided',
        ACCOUNT_ALREADY_CONFIRMED: 'Account already confirmed',
        ACCOUNT_NOT_CONFIRMED: 'Account not confirmed',

        NO_TOKEN_PROVIDED: 'Authentication token is required',
        INVALID_TOKEN: 'Invalid or expired token',
        USER_NOT_FOUND: 'User associated with this token does not exist',
        NOT_LOGGED_IN: 'User is not logged in',
        NOT_FOUND: (type) => `${type} not found`,
        NOT_VERIFIED: 'Account not verified'
    },

    PRODUCT: {
        NOT_FOUND: 'Product not found',
        ALREADY_EXISTS: 'Product already exists',
        SKU_EXISTS: 'Product with this SKU already exists',
        SLUG_EXISTS: 'Product with this slug already exists',
        VARIANT_NOT_FOUND: 'Product variant not found',
        OUT_OF_STOCK: 'Product is out of stock',
        INSUFFICIENT_STOCK: 'Insufficient stock available',
        INVALID_VARIANT: 'Invalid product variant',
        CATEGORY_NOT_FOUND: 'Product category not found',
        PRICE_INVALID: 'Invalid price format'
    },

    VALIDATION: {
        FAILED: 'Validation failed',
        REQUIRED_FIELDS_MISSING: 'Required fields are missing',
        INVALID_EMAIL: 'The email address provided is invalid',
        PASSWORD_TOO_WEAK: 'The password provided is too weak',
        INVALID_PHONE_NUMBER: 'Invalid phone number format',
        INVALID_URL: 'Invalid URL format',
        INVALID_ENUM_VALUE: (field, values) => `Invalid ${field}. Allowed values: ${values.join(', ')}`,
        INVALID_NUMBER: (field) => `${field} must be a valid number`,
        INVALID_ARRAY: (field) => `${field} must be an array`,
        MAX_LENGTH_EXCEEDED: (field, max) => `${field} cannot exceed ${max} characters`,
        MIN_LENGTH_REQUIRED: (field, min) => `${field} must be at least ${min} characters`
    },

    ERROR: {
        SOMETHING_WENT_WRONG: 'Something went wrong!',
        INTERNAL_SERVER_ERROR: 'Internal server error',
        NOT_FOUND: (entity) => `${entity} not found , Please Book Consultation `,
        ALREADY_EXISTS: (entity) => `${entity} already exists`,
        TOO_MANY_REQUESTS: 'Too many requests! Please try again after some time',
        BAD_REQUEST: 'Bad request',
        DATABASE_ERROR: 'A database error occurred',
        SERVICE_UNAVAILABLE: 'Service temporarily unavailable',
        DUPLICATE_ENTRY: (field) => `Duplicate entry for ${field}`,
        INVALID_OPERATION: 'Invalid operation requested'
    },

    ADMIN: {
        UNAUTHORIZED: 'Admin access required',
        FORBIDDEN: 'Admin privileges required for this action',
        BULK_UPDATE_SUCCESS: (count) => `Successfully updated ${count} items`,
        BULK_DELETE_SUCCESS: (count) => `Successfully deleted ${count} items`,
        ANALYTICS_GENERATED: 'Analytics data generated successfully'
    },

    COMMON: {
        INVALID_PARAMETERS: (param) => (param ? `Invalid parameter: ${param}` : 'Invalid parameters provided'),
        ACTION_NOT_ALLOWED: 'This action is not allowed',
        OPERATION_FAILED: (operation) => `${operation} operation failed`,
        OPERATION_SUCCESS: (operation) => `${operation} operation succeeded`,
        FAILED_TO_SAVE: (entity) => `Failed to save ${entity}`,
        INVALID_ID: 'Invalid ID format provided',
        FAILED_TO_UPDATE: (entity) => `Failed to update ${entity}`,
        PAGINATION_INVALID: 'Invalid pagination parameters',
        SORT_INVALID: 'Invalid sort parameters',
        FILTER_INVALID: 'Invalid filter parameters'
    },
    ORDER: {
        NOT_FOUND: 'Order not found',
        ALREADY_EXISTS: 'Order already exists',
        INSUFFICIENT_STOCK: 'Insufficient stock for requested quantity',
        INVALID_STATUS: 'Invalid order status',
        CANNOT_CANCEL: 'Order cannot be cancelled in current status',
        PAYMENT_FAILED: 'Payment verification failed',
        PAYMENT_SUCCESS: 'Payment completed successfully',
        ORDER_CONFIRMED: 'Order confirmed successfully',
        ORDER_CANCELLED: 'Order cancelled successfully',
        INVALID_COUPON: 'Invalid or expired coupon code',
        COUPON_NOT_APPLICABLE: 'Coupon is not applicable for this order',
        MINIMUM_AMOUNT_NOT_MET: 'Minimum order amount not met for coupon',
        SUBSCRIPTION_PAUSED: 'Subscription paused successfully',
        SUBSCRIPTION_RESUMED: 'Subscription resumed successfully',
        SUBSCRIPTION_NOT_FOUND: 'Subscription not found',
        INVALID_SUBSCRIPTION: 'Invalid subscription details',
        ADDRESS_REQUIRED: 'Shipping address is required',
        INVALID_PAYMENT_METHOD: 'Invalid payment method selected'
    },

    customMessage: (message) => message
}
