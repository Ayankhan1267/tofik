'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'

const ProfilePage = () => {
    const router = useRouter()

    useEffect(() => {
        // Redirect to orders page by default
        router.push('/profile/orders')
    }, [router])

    return (
        <div className="flex items-center justify-center h-64">
            <div className="text-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
                <p className="mt-2 text-gray-600">Loading...</p>
            </div>
        </div>
    )
}

export default ProfilePage
