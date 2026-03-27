'use client'
import { useState, useEffect } from 'react'
import Link from 'next/link'
import { X } from 'lucide-react'

const MESSAGES = [
    { icon: '🎁', text: 'FREE GIFT on prepaid orders above ₹499', link: '/products' },
    { icon: '🚚', text: 'FREE Shipping on orders above ₹499', link: '/products' },
    { icon: '🌿', text: 'Natural Indian ingredients. Clinically tested. No harmful chemicals.', link: '/products' },
    { icon: '⭐', text: '50,000+ happy customers across India', link: '/products' },
    { icon: '✨', text: 'AI-powered free skin analysis — Know Your Skin in 2 mins', link: '/skin-analysis' },
]

export default function AnnouncementBar() {
    const [current, setCurrent] = useState(0)
    const [dismissed, setDismissed] = useState(false)
    const [visible, setVisible] = useState(true)

    // Auto-rotate every 3.5 seconds
    useEffect(() => {
        if (dismissed) return
        const timer = setInterval(() => {
            setVisible(false)
            setTimeout(() => {
                setCurrent((c) => (c + 1) % MESSAGES.length)
                setVisible(true)
            }, 250)
        }, 3500)
        return () => clearInterval(timer)
    }, [dismissed])

    if (dismissed) return null

    const msg = MESSAGES[current]

    return (
        <div className="bg-[#0197a6] text-white text-center py-2 px-4 relative overflow-hidden">
            <div className="flex items-center justify-center gap-2 text-sm font-medium">
                <button
                    onClick={() => setCurrent((current - 1 + MESSAGES.length) % MESSAGES.length)}
                    className="hidden sm:flex items-center justify-center w-5 h-5 rounded-full hover:bg-white/20 transition-colors flex-shrink-0"
                >
                    ‹
                </button>
                <Link
                    href={msg.link}
                    className="flex items-center gap-2 hover:underline transition-opacity duration-200"
                    style={{ opacity: visible ? 1 : 0 }}
                >
                    <span>{msg.icon}</span>
                    <span>{msg.text}</span>
                </Link>
                <button
                    onClick={() => setCurrent((current + 1) % MESSAGES.length)}
                    className="hidden sm:flex items-center justify-center w-5 h-5 rounded-full hover:bg-white/20 transition-colors flex-shrink-0"
                >
                    ›
                </button>
            </div>
            <button
                onClick={() => setDismissed(true)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-white/70 hover:text-white transition-colors"
            >
                <X className="w-4 h-4" />
            </button>
        </div>
    )
}
