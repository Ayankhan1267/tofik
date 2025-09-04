'use client'

import { useEffect, useState } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import useUserStore from '@/store/userStore'
import { canAccessRoute, ROUTE_PERMISSIONS, hasPermission, hasAnyRole } from '@/lib/rolePermissions'
import { toast } from 'sonner'

export default function RoleGuard({ children, requiredPermissions, requiredRoles, fallback = null }) {
    const { user, isAdminUser } = useUserStore()
    const router = useRouter()
    const pathname = usePathname()
    const [hasAccess, setHasAccess] = useState(false)
    const [isChecking, setIsChecking] = useState(true)

    useEffect(() => {
        if (!user) {
            setIsChecking(false)
            setHasAccess(false)
            return
        }

        // First check if user has any admin role at all
        if (!isAdminUser()) {
            setIsChecking(false)
            setHasAccess(false)
            toast.error('Access denied - Admin privileges required')
            return
        }

        let access = true

        // Check specific role requirements
        if (requiredRoles && requiredRoles.length > 0) {
            access = hasAnyRole(user.role, requiredRoles)
            if (!access) {
                toast.error(`Access denied - This section requires one of these roles: ${requiredRoles.join(', ')}`)
            }
        }

        // Check permission requirements
        if (access && requiredPermissions && requiredPermissions.length > 0) {
            access = requiredPermissions.some(permission => hasPermission(user.role, permission))
            if (!access) {
                toast.error('Access denied - Insufficient permissions for this action')
            }
        }

        // Check route-based permissions if no specific requirements
        if (access && !requiredPermissions && !requiredRoles) {
            const routePermissions = ROUTE_PERMISSIONS[pathname]
            if (routePermissions && routePermissions.length > 0) {
                access = canAccessRoute(user.role, routePermissions)
                if (!access) {
                    toast.error('Access denied - You do not have permission to view this page')
                }
            }
        }

        setHasAccess(access)
        setIsChecking(false)
    }, [user, isAdminUser, requiredPermissions, requiredRoles, pathname])

    if (isChecking) {
        return (
            <div className="flex items-center justify-center p-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-teal-600"></div>
            </div>
        )
    }

    if (!hasAccess) {
        if (fallback) {
            return fallback
        }
        
        return (
            <div className="flex flex-col items-center justify-center p-8 text-center">
                <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mb-4">
                    <svg className="w-8 h-8 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.732-.833-2.5 0L4.268 18.5c-.77.833.192 2.5 1.732 2.5z" />
                    </svg>
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Access Denied</h3>
                <p className="text-gray-600 mb-4">You don't have permission to access this section.</p>
                {user && (
                    <div className="bg-gray-50 p-4 rounded-lg">
                        <p className="text-sm text-gray-600 mb-1">
                            <span className="font-medium">Current Role:</span> {user.role || 'Unknown'}
                        </p>
                        <p className="text-sm text-gray-500">
                            Contact your administrator if you believe this is an error.
                        </p>
                    </div>
                )}
            </div>
        )
    }

    return children
}