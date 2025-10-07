import responseMessage from '../constant/responseMessage.js'
import httpError from '../util/httpError.js'
import { hasPermission, hasAnyPermission, ROLE_PERMISSIONS } from '../constant/rolePermissions.js'

const authorize = (options) => {
    return (req, _res, next) => {
        try {
            const user = req.authenticatedUser

            if (!user) {
                return httpError(next, new Error(responseMessage.AUTH.UNAUTHORIZED), req, 401)
            }


            if (Array.isArray(options)) {
                if (!options.includes(user.role)) {
                    return httpError(next, new Error(responseMessage.AUTH.FORBIDDEN), req, 403)
                }
            } else if (typeof options === 'object') {
                const { roles, permissions, requireAll = false } = options

                let hasRoleAccess = true
                let hasPermissionAccess = true


                if (roles && roles.length > 0) {
                    hasRoleAccess = roles.includes(user.role)
                }


                if (permissions && permissions.length > 0) {
                    hasPermissionAccess = requireAll
                        ? permissions.every(permission => hasPermission(user.role, permission))
                        : hasAnyPermission(user.role, permissions)
                }


                if (roles && permissions) {
                    if (!hasRoleAccess || !hasPermissionAccess) {
                        return httpError(next, new Error(responseMessage.AUTH.FORBIDDEN), req, 403)
                    }
                } else if (roles && !hasRoleAccess) {
                    return httpError(next, new Error(responseMessage.AUTH.FORBIDDEN), req, 403)
                } else if (permissions && !hasPermissionAccess) {
                    return httpError(next, new Error(responseMessage.AUTH.FORBIDDEN), req, 403)
                }
            } else if (typeof options === 'string') {
                if (!hasPermission(user.role, options)) {
                    return httpError(next, new Error(responseMessage.AUTH.FORBIDDEN), req, 403)
                }
            }

            next()
        } catch (error) {
            httpError(next, error, req, 500)
        }
    }
}

export const authorization = authorize
export const requirePermissions = (permissions) => authorize({ permissions })

export default authorize
