'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import useUserStore from '@/store/userStore'
import { useGetProfile } from '@/hooks/useAuth'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { ShieldX, Home, Loader2 } from 'lucide-react'
import { USER_ROLES } from '@/lib/rolePermissions'

export default function SpecialistGuard({ children }) {
    const router = useRouter()
    const { user: userFromStore } = useUserStore()
    const [isClient, setIsClient] = useState(false)

    useEffect(() => {
        setIsClient(true)
    }, [])

    // useGetProfile provides the live data from the API
    const { isLoading, isSuccess, data: profileData } = useGetProfile()

    // Prioritize live data from the query, fallback to the store
    const user = profileData?.data || userFromStore

    // On the server or before the client has mounted, render a consistent loading state
    if (!isClient) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <div className="flex items-center gap-3">
                    <Loader2 className="h-6 w-6 animate-spin text-teal-600" />
                    <span className="text-gray-600">Loading...</span>
                </div>
            </div>
        )
    }

    // While the token is being validated on the client, show a loading indicator
    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <div className="flex items-center gap-3">
                    <Loader2 className="h-6 w-6 animate-spin text-teal-600" />
                    <span className="text-gray-600">Verifying permissions...</span>
                </div>
            </div>
        )
    }

    // After validation, check if user has specialist role
    if (isSuccess && user) {
        if (user.role === USER_ROLES.SKIN_SPECIALIST) {
            return children
        }

        // If user is authenticated but not a specialist, show access denied
        if (user.role !== USER_ROLES.SKIN_SPECIALIST) {
            return (
                <div className="min-h-screen flex items-center justify-center bg-gray-50">
                    <Card className="w-full max-w-md">
                        <CardContent className="pt-6">
                            <div className="text-center space-y-4">
                                <ShieldX className="h-12 w-12 text-red-500 mx-auto" />
                                <h2 className="text-xl font-semibold text-gray-900">Access Denied</h2>
                                <p className="text-gray-600">
                                    You don't have permission to access the specialist panel.
                                </p>
                                <div className="space-y-2">
                                    <p className="text-sm text-gray-500">
                                        Logged in as:{' '}
                                        <span className="font-medium">
                                            {user?.phoneNumber || user?.email || 'N/A'}
                                        </span>
                                    </p>
                                    <p className="text-sm text-gray-500">
                                        Current Role:{' '}
                                        <span className="font-medium capitalize">{user?.role || 'user'}</span>
                                    </p>
                                </div>
                                <Button onClick={() => router.push('/')} variant="outline" className="w-full">
                                    <Home className="h-4 w-4 mr-2" />
                                    Go to Home
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            )
        }

        // If no user data but authentication was successful, allow rendering
        return children
    }

    // This case covers users who are not authenticated (no token) or whose token is invalid
    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50">
            <Card className="w-full max-w-md">
                <CardContent className="pt-6">
                    <div className="text-center space-y-4">
                        <ShieldX className="h-12 w-12 text-red-500 mx-auto" />
                        <h2 className="text-xl font-semibold text-gray-900">Authentication Required</h2>
                        <p className="text-gray-600">
                            You must be logged in as a specialist to view this page.
                        </p>
                        <Button onClick={() => router.push('/')} className="w-full">
                            <Home className="h-4 w-4 mr-2" />
                            Go to Home & Login
                        </Button>
                    </div>
                </CardContent>
            </Card>
        </div>
    )
}
