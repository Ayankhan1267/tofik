'use client'

import Header from '@/components/common/Header'
import Footer from '@/components/common/Footer'
import { useAuthInit } from '../../hooks/useAuthInit'
import BottomNavigationBar from '@/components/common/BottomNavigationBar'
import { Separator } from '@/components/ui/separator'

export default function RootLayout({ children }) {
    useAuthInit()

    return (
        <div className="flex flex-col min-h-screen bg-gray-50/50">
            <Header />
            <Separator className="hidden md:block" />
            <main className="flex-grow pb-24 md:pb-0">{children}</main>
            <Footer />
            <BottomNavigationBar />
        </div>
    )
}

