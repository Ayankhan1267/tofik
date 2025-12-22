'use client';

import Footer from '../../components/common/Footer'
import Header from '../../components/common/Header'
import { useAuthInit } from '../../hooks/useAuthInit'
import RoleRedirect from '@/components/auth/RoleRedirect'

export default function MainLayout({ children }) {
    // Initialize auth state on app load
    useAuthInit()

    return (
        <RoleRedirect>
            <Header />
            <main className="flex-grow pb-5 md:pb-0">{children}</main>
            <Footer />
        </RoleRedirect>
    )
}
