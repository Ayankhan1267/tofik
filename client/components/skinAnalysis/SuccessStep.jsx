'use client'

import { useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'

const SuccessStep = () => {
    const router = useRouter()

    const leadTracked = useRef(false)

    useEffect(() => {
        if (leadTracked.current) return
        leadTracked.current = true

        const trackLead = () => {
            if (typeof window !== 'undefined' && window.fbq) {
                window.fbq('track', 'Lead')
                console.log('FB Pixel Lead event fired')
                return true
            }
            return false
        }

        if (!trackLead()) {
            const interval = setInterval(() => {
                if (trackLead()) {
                    clearInterval(interval)
                }
            }, 500)

            setTimeout(() => clearInterval(interval), 5000)
        }
    }, [])

    const handleContinue = () => {
        router.push('/profile')
    }

    return (
        <div className="min-h-full bg-white px-6 py-8">
            <div className="max-w-3xl mx-auto text-center">
                <h1 className="text-4xl font-semibold text-gray-900 mb-6">Registration Successful</h1>

                <div className="space-y-8">
                    {/* Success Icon */}
                    <div className="flex justify-center mb-8">
                        <div className="w-32 h-32 bg-green-100 rounded-full flex items-center justify-center">
                            <svg
                                className="w-16 h-16 text-green-500"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24">
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={3}
                                    d="M5 13l4 4L19 7"
                                />
                            </svg>
                        </div>
                    </div>

                    {/* Thank You Message */}
                    <div className="space-y-6">
                        <h2 className="text-3xl font-bold text-gray-900">Thank You for Sharing!</h2>
                        <p className="text-gray-600 text-lg max-w-2xl mx-auto leading-relaxed">
                            We've received your skin profile and message. Our experts will review your details and recommend the best skincare routine
                            just for you.
                        </p>
                        <p className="text-gray-600 text-base">you will receive the consultation product in your skin profile section.</p>
                    </div>

                    {/* Close Button */}
                    <div className="mt-12">
                        <Button
                            onClick={handleContinue}
                            className="bg-primary hover:bg-primary/90 text-white px-12 py-4 rounded-lg font-medium text-lg">
                            Continue to Dashboard
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default SuccessStep
