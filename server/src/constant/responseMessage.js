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

    VALIDATION: {
        FAILED: 'Validation failed',
        REQUIRED_FIELDS_MISSING: 'Required fields are missing',
        INVALID_EMAIL: 'The email address provided is invalid',
        PASSWORD_TOO_WEAK: 'The password provided is too weak'
    },

    ERROR: {
        SOMETHING_WENT_WRONG: 'Something went wrong!',
        INTERNAL_SERVER_ERROR: 'Internal server error',
        NOT_FOUND: (entity) => `${entity} not found`,
        ALREADY_EXISTS: (entity) => `${entity} already exists`,
        TOO_MANY_REQUESTS: 'Too many requests! Please try again after some time',
        BAD_REQUEST: 'Bad request',
        DATABASE_ERROR: 'A database error occurred',
        SERVICE_UNAVAILABLE: 'Service temporarily unavailable'
    },
    COMMON: {
        INVALID_PARAMETERS: (param) => (param ? `Invalid parameter: ${param}` : 'Invalid parameters provided'),
        ACTION_NOT_ALLOWED: 'This action is not allowed',
        OPERATION_FAILED: (operation) => `${operation} operation failed`,
        OPERATION_SUCCESS: (operation) => `${operation} operation succeeded`,
        FAILED_TO_SAVE: (entity) => `Failed to save ${entity}`,
        INVALID_ID: 'Invalid ID format provided',
        FAILED_TO_UPDATE: (entity) => `Failed to update ${entity}`
    },
    customMessage: (message) => message
}