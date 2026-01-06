'use client';

import { useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useIsAuthenticated } from '@/hooks/useAuth';

const adminRoles = [
    'admin', 'site-admin', 'catalog-manager', 'content-manager', 
    'marketing-manager', 'orders-support', 'finance', 'inventory-ops', 'external-auditor'
];

/**
 * A client component that handles redirecting authenticated users with special roles
 * (admin, specialist) away from public pages to their respective dashboards.
 */
const RoleRedirect = ({ children }) => {
    const { user, isAuthenticated, isLoading } = useIsAuthenticated();
    const router = useRouter();
    const pathname = usePathname();

    useEffect(() => {
        if (isLoading || !isAuthenticated || !user) {
            // Wait until authentication state is resolved
            return;
        }

        const isAdmin = adminRoles.includes(user.role);
        const isSpecialist = user.role === 'skin-specialist';

        // Check if the current path is a public-facing path
        // and not part of the admin or specialist dashboards.
        const isAdminUser = adminRoles.includes(user.role);
        const isSpecialistUser = user.role === 'skin-specialist';

        const isOnAdminPath = pathname.startsWith('/admin');
        const isOnSpecialistPath = pathname.startsWith('/specialist');
        const isOnPublicPath = !isOnAdminPath && !isOnSpecialistPath;

        if (isAuthenticated && user) { // Only proceed if authentication state is resolved and user object is available
            if (isAdminUser) {
                if (isOnPublicPath || isOnSpecialistPath) {
                    router.replace('/admin');
                }
            } else if (isSpecialistUser) {
                if (isOnPublicPath || isOnAdminPath) {
                    router.replace('/specialist');
                }
            } else { // Not isAdminUser and not isSpecialistUser
                if (isOnAdminPath || isOnSpecialistPath) {
                    router.replace('/'); // Redirect to home or a suitable public page
                }
            }
        }
        
    }, [user, isAuthenticated, isLoading, pathname, router]);

    // Determine if a redirection is imminent based on user role and current path.
    const isAdminUser = adminRoles.includes(user?.role);
    const isSpecialistUser = user?.role === 'skin-specialist';

    const isOnAdminPath = pathname.startsWith('/admin');
    const isOnSpecialistPath = pathname.startsWith('/specialist');
    const isOnPublicPath = !isOnAdminPath && !isOnSpecialistPath;

    let shouldRenderSpinner = false;

    if (!isLoading && isAuthenticated && user) { // Only evaluate spinner if auth state is resolved
        if (isAdminUser) {
            if (isOnPublicPath || isOnSpecialistPath) {
                shouldRenderSpinner = true;
            }
        } else if (isSpecialistUser) {
            if (isOnPublicPath || isOnAdminPath) {
                shouldRenderSpinner = true;
            }
        } else { // Not isAdminUser and not isSpecialistUser
            if (isOnAdminPath || isOnSpecialistPath) {
                shouldRenderSpinner = true;
            }
        }
    }

    if (!isLoading && shouldRenderSpinner) {
        // Render a loading state to prevent flash of content before redirection
        return (
            <div className="flex h-screen w-full items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900" />
            </div>
        );
    }

    return <>{children}</>;
};

export default RoleRedirect;
