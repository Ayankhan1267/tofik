'use client'

import { usePathname } from 'next/navigation'
import Header from '@/components/common/Header'
import Footer from '@/components/common/Footer'
import { useAuthInit } from '../../hooks/useAuthInit'
import BottomNavigationBar from '@/components/common/BottomNavigationBar'
import { Separator } from '@/components/ui/separator'
import RoleRedirect from '@/components/auth/RoleRedirect'
import SkinProfileBanner from '@/components/common/SkinProfileBanner'
import AnnouncementBar from '@/components/home/AnnouncementBar'

export default function RootLayout({ children }) {
    useAuthInit()
    const pathname = usePathname()
    
    const isProductDetailPage = pathname.match(/^\/products\/[a-zA-Z0-9-]+\/[a-zA-Z0-9]+$/)
    const isQuizPage = pathname.startsWith('/skin-analysis/quiz') || pathname.startsWith('/skin-analysis/waiting')

    if (isQuizPage) {
        return (
            <RoleRedirect>
                <div className="flex flex-col min-h-screen">{children}</div>
            </RoleRedirect>
        )
    }

    return (
        <RoleRedirect>
        <div className="flex flex-col min-h-screen">
            <AnnouncementBar />
            <Header />
            <SkinProfileBanner />
            <Separator className="hidden md:block" />
            <main className="grow pb-5 md:pb-0">{children}</main>
            <Footer />
            {!isProductDetailPage && <BottomNavigationBar />}
        </div>
        </RoleRedirect>
    )
}
