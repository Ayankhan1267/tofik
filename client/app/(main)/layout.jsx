'use client'

import Header from '@/components/common/Header'
import Footer from '@/components/common/Footer'
import { useAuthInit } from '../../hooks/useAuthInit'

export default function RootLayout({ children }) {
    useAuthInit()

    return (
        <div>
            <Header />
            {children}
            <Footer />
        </div>
    )
}
