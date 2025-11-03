import { Montserrat } from 'next/font/google'
import './globals.css'
import Script from 'next/script'

import { Toaster } from 'sonner'
import QueryProvider from '../providers/QueryProvider'
import MaintenancePage from '../components/MaintenancePage'

const montserrat = Montserrat({
    weight: ['400', '500', '600', '700'],
    subsets: ['latin']
})

export const metadata = {
    title: 'Rabt Naturals',
    description: 'Natural skincare products for healthy, glowing skin'
}

export default function RootLayout({ children }) {
    // Check if maintenance mode is enabled
    const isMaintenanceMode = 'false'

    return (
        <html lang="en">
            <body className={`${montserrat.className} antialiased`}>
                <QueryProvider>
                    {isMaintenanceMode ? <MaintenancePage /> : children}
                </QueryProvider>

                <Toaster
                    position="top-left"
                    richColors={true}
                    expand={false}
                    duration={1000}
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

                <Script
                    id="meta-pixel"
                    strategy="afterInteractive">
                    {`
                        !function(f,b,e,v,n,t,s)
                        {if(f.fbq)return;n=f.fbq=function(){n.callMethod ?
                            n.callMethod.apply(n, arguments) : n.queue.push(arguments)};
                        if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
                        n.queue=[];t=b.createElement(e);t.async=!0;
                        t.src=v;s=b.getElementsByTagName(e)[0];
                        s.parentNode.insertBefore(t,s)}(window, document,'script',
                        'https://connect.facebook.net/en_US/fbevents.js');
                        fbq('init', '501161535976565');
                        fbq('track', 'PageView');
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
