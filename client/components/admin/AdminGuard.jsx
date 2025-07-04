'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import useUserStore from '@/store/userStore'
import { useGetProfile } from '@/hooks/useAuth'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { ShieldX, Home, Loader2 } from 'lucide-react'

const AdminGuard = ({ children }) => {
    const router = useRouter()
    const { user, isAuthenticated, isAdmin, checkAuth, isLoading, setUser } = useUserStore()
    const [authChecked, setAuthChecked] = useState(false)
    const [adminCheckAttempts, setAdminCheckAttempts] = useState(0)

    // Fetch user profile to ensure we have complete user data
    const { data: profileData, isLoading: profileLoading, isSuccess: profileSuccess } = useGetProfile()

    // Update user store when profile is fetched
    useEffect(() => {
        if (profileSuccess && profileData?.data) {
            setUser(profileData.data)
        }
    }, [profileSuccess, profileData, setUser])

    // Check authentication and admin privileges
    useEffect(() => {
        const checkAuthentication = async () => {
            const isAuth = checkAuth()

            if (!isAuth) {
                router.replace('/')
                return
            }

            // Wait for user data to load
            if (!user && adminCheckAttempts < 10) {
                setAdminCheckAttempts((prev) => prev + 1)
                setTimeout(() => checkAuthentication(), 500)
                return
            }

            setAuthChecked(true)
        }

        checkAuthentication()
    }, [checkAuth, router, user, adminCheckAttempts])

    // Show loading state while checking authentication or loading profile
    if (isLoading || profileLoading || !authChecked) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <div className="flex items-center gap-3">
                    <Loader2 className="h-6 w-6 animate-spin text-teal-600" />
                    <span className="text-gray-600">Verifying permissions...</span>
                </div>
            </div>
        )
    }

    // Redirect unauthenticated users
    if (!isAuthenticated) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <Card className="w-full max-w-md">
                    <CardContent className="pt-6">
                        <div className="text-center space-y-4">
                            <ShieldX className="h-12 w-12 text-red-500 mx-auto" />
                            <h2 className="text-xl font-semibold text-gray-900">Authentication Required</h2>
                            <p className="text-gray-600">You need to be logged in to access this page.</p>
                            <Button
                                onClick={() => router.push('/')}
                                className="w-full">
                                <Home className="h-4 w-4 mr-2" />
                                Go to Home
                            </Button>
                        </div>
                    </CardContent>
                </Card>
            </div>
        )
    }

    // Show access denied for non-admin users
    if (isAuthenticated && user && !isAdmin()) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <Card className="w-full max-w-md">
                    <CardContent className="pt-6">
                        <div className="text-center space-y-4">
                            <ShieldX className="h-12 w-12 text-red-500 mx-auto" />
                            <h2 className="text-xl font-semibold text-gray-900">Access Denied</h2>
                            <p className="text-gray-600">You don't have permission to access the admin panel. Admin privileges are required.</p>
                            <div className="space-y-2">
                                <p className="text-sm text-gray-500">
                                    Currently logged in as: <span className="font-medium">{user?.phoneNumber || user?.email}</span>
                                </p>
                                <p className="text-sm text-gray-500">
                                    Role: <span className="font-medium">{user?.role || 'User'}</span>
                                </p>
                            </div>
                            <div className="flex gap-2">
                                <Button
                                    onClick={() => router.push('/')}
                                    variant="outline"
                                    className="flex-1">
                                    <Home className="h-4 w-4 mr-2" />
                                    Go to Home
                                </Button>
                                <Button
                                    onClick={() => router.push('/profile')}
                                    className="flex-1">
                                    Go to Profile
                                </Button>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>
        )
    }

    // Render admin content for authorized users
    return children
}

export default AdminGuard
