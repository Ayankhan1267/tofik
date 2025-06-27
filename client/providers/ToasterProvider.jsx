'use client'

import { Toaster } from 'sonner'

export function ToasterProvider() {
    return (
        <Toaster
            position="top-right"
            richColors
            expand={false}
            duration={4000}
            closeButton
            toastOptions={{
                style: {
                    background: 'white',
                    border: '1px solid #e2e8f0',
                    color: '#1e293b'
                },
                className: 'class',
                descriptionClassName: 'text-slate-600'
            }}
        />
    )
}
