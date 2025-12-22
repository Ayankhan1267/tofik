'use client'

import { usePathname } from 'next/navigation'
import Header from '@/components/common/Header'
import Footer from '@/components/common/Footer'
import { useAuthInit } from '../../hooks/useAuthInit'
import BottomNavigationBar from '@/components/common/BottomNavigationBar'
import { Separator } from '@/components/ui/separator'
import RoleRedirect from '@/components/auth/RoleRedirect'

export default function RootLayout({ children }) {
    useAuthInit()
    const pathname = usePathname()
    
    // Hide BottomNavigationBar on product detail pages
    const isProductDetailPage = pathname.match(/^\/products\/[a-zA-Z0-9-]+\/[a-zA-Z0-9]+$/)

    return (
        <RoleRedirect>
        <div className="flex flex-col min-h-screen">
            <Header />
            <Separator className="hidden md:block" />
            <main className="flex-grow pb-5 md:pb-0">{children}</main>
            <Footer />
            {!isProductDetailPage && <BottomNavigationBar />}
        </div>
        </RoleRedirect>
    )
}
