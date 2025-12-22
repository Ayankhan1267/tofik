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
        const isPublicPath = !pathname.startsWith('/admin') && !pathname.startsWith('/specialist');

        if (isPublicPath) {
            if (isAdmin) {
                router.replace('/admin');
            } else if (isSpecialist) {
                router.replace('/specialist');
            }
        }
        
    }, [user, isAuthenticated, isLoading, pathname, router]);

    // Render children only if the user is not a privileged user on a public path.
    // This prevents a flash of public content before redirection.
    const isPrivilegedUser = adminRoles.includes(user?.role) || user?.role === 'skin-specialist';
    const isPublicPath = !pathname.startsWith('/admin') && !pathname.startsWith('/specialist');

    if (!isLoading && isPrivilegedUser && isPublicPath) {
        // Render a loading state or null while redirecting
        return (
            <div className="flex h-screen w-full items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900" />
            </div>
        );
    }

    return <>{children}</>;
};

export default RoleRedirect;
