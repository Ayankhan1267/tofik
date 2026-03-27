import { Montserrat } from 'next/font/google'
import './globals.css'
import Script from 'next/script'
import { Suspense } from 'react'

import { Toaster } from 'sonner'
import QueryProvider from '../providers/QueryProvider'
import FacebookPixel from '@/components/FacebookPixel'

const montserrat = Montserrat({
    weight: ['400', '500', '600', '700'],
    subsets: ['latin']
})

export const viewport = {
    width: 'device-width',
    initialScale: 1,
    maximumScale: 1,
}

export const metadata = {
    title: 'Rabt Naturals',
    description: 'Natural skincare products for healthy, glowing skin',
    icons: {
        icon: '/favicon.png'
    }
}

export default function RootLayout({ children }) {
    return (
        <html lang="en">
            <body className={`${montserrat.className} antialiased`}>
                <QueryProvider>{children}</QueryProvider>
                <Suspense fallback={null}>
                    <FacebookPixel />
                </Suspense>

                <Toaster
                    position="top-left"
                    richColors={true}
                    expand={false}
                    duration={3000}
                    closeButton={false}
                    className="text-sm"
                />

                <Script
                    src="https://www.googletagmanager.com/gtag/js?id=G-3E6TCG1FRC"
                    strategy="afterInteractive"
                />
                <Script
                    id="google-analytics"
                    strategy="afterInteractive">
                    {`
                        window.dataLayer = window.dataLayer || [];
                        function gtag(){dataLayer.push(arguments);}
                        gtag('js', new Date());
                        gtag('config', 'G-3E6TCG1FRC');
                    `}
                </Script>

                <noscript>
                    <img
                        height="1"
                        width="1"
                        style={{ display: 'none' }}
                        src="https://www.facebook.com/tr?id=501161535976565&ev=PageView&noscript=1"
                    />
                </noscript>
            </body>
        </html>
    )
}
