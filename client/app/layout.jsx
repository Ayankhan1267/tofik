import { Montserrat } from 'next/font/google'
import './globals.css'

import { Toaster } from 'sonner'
import QueryProvider from '../providers/QueryProvider'

const montserrat = Montserrat({
    weight: ['400', '500', '600', '700'],
    subsets: ['latin']
})

export const metadata = {
    title: 'Rabt Naturals',
    description: 'Natural skincare products for healthy, glowing skin'
}

export default function RootLayout({ children }) {
    return (
        <html lang="en">
            <body className={`${montserrat.className} antialiased`}>
                <QueryProvider>{children}</QueryProvider>

                <Toaster
                    position="bottom-right"
                    richColors
                    expand={true}
                    duration={4000}
                    closeButton
                />
            </body>
        </html>
    )
}

