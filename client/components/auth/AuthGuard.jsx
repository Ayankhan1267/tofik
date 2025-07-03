'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import useUserStore from '@/store/userStore'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { ShieldX, Home, Loader2, LogIn } from 'lucide-react'
import { LoginModal } from '@/components/auth'

const AuthGuard = ({ children }) => {
    const router = useRouter()
    const { isAuthenticated, checkAuth, isLoading } = useUserStore()
    const [authChecked, setAuthChecked] = useState(false)
    const [showLoginModal, setShowLoginModal] = useState(false)

    useEffect(() => {
        const checkAuthentication = () => {
            // Check if user is authenticated
            const isAuth = checkAuth()

            if (!isAuth) {
                setAuthChecked(true)
                return
            }

            setAuthChecked(true)
        }

        // Add a small delay to prevent flash
        const timer = setTimeout(checkAuthentication, 100)
        return () => clearTimeout(timer)
    }, [checkAuth])

    // Show loading spinner while checking authentication
    if (isLoading || !authChecked) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <div className="flex items-center gap-3">
                    <Loader2 className="h-6 w-6 animate-spin text-teal-600" />
                    <span className="text-gray-600">Checking authentication...</span>
                </div>
            </div>
        )
    }

    // User is not authenticated
    if (!isAuthenticated) {
        return (
            <>
                <div className="min-h-screen flex items-center justify-center bg-gray-50">
                    <Card className="w-full max-w-md">
                        <CardContent className="pt-6">
                            <div className="text-center space-y-4">
                                <ShieldX className="h-12 w-12 text-orange-500 mx-auto" />
                                <h2 className="text-xl font-semibold text-gray-900">Login Required</h2>
                                <p className="text-gray-600">You need to be logged in to access your profile and account settings.</p>
                                <div className="flex gap-2">
                                    <Button
                                        onClick={() => router.push('/')}
                                        variant="outline"
                                        className="flex-1">
                                        <Home className="h-4 w-4 mr-2" />
                                        Go to Home
                                    </Button>
                                    <Button
                                        onClick={() => setShowLoginModal(true)}
                                        className="flex-1">
                                        <LogIn className="h-4 w-4 mr-2" />
                                        Login
                                    </Button>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Login Modal */}
                <LoginModal
                    isOpen={showLoginModal}
                    onClose={() => setShowLoginModal(false)}
                />
            </>
        )
    }

    // User is authenticated, render protected content
    return children
}

export default AuthGuard
