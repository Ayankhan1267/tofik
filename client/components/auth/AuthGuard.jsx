'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useIsAuthenticated } from '@/hooks/useAuth'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { ShieldX, Home, Loader2, LogIn } from 'lucide-react'
import { LoginModal } from '@/components/auth'

const AuthGuard = ({ children }) => {
    const router = useRouter()
    const { isAuthenticated, isLoading } = useIsAuthenticated()
    const [showLoginModal, setShowLoginModal] = useState(false)
    const [isMounted, setIsMounted] = useState(false)

    useEffect(() => {
        setIsMounted(true)
    }, [])

    // Show a loader while the auth state is being determined or before the component has mounted.
    // This ensures the server and initial client render are the same.
    if (!isMounted || isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <div className="flex items-center gap-3">
                    <Loader2 className="h-6 w-6 animate-spin text-teal-600" />
                    <span className="text-gray-600">Checking authentication...</span>
                </div>
            </div>
        )
    }

    // If not authenticated, show a login prompt.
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

    // If authenticated, render the protected content.
    return children
}

export default AuthGuard
