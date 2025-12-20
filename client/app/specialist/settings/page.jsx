'use client'

import { useRouter } from 'next/navigation'
import useUserStore from '@/store/userStore'
import { useLogout } from '@/hooks/useAuth'
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Loader2, LogOut } from 'lucide-react'
import { toast } from 'sonner'

export default function SpecialistSettingsPage() {
    const router = useRouter()
    const { user, isLoading } = useUserStore()
    const logoutMutation = useLogout()

    const getInitials = (firstName, lastName) => {
        if (firstName && lastName) {
            return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase()
        }
        return 'SP'
    }

    const handleLogout = async () => {
        try {
            await logoutMutation.mutateAsync()
            router.push('/') // Redirect to homepage after logout
        } catch (error) {
            toast.error('Failed to logout. Please try again.')
        }
    }

    if (isLoading || !user) {
        return (
            <div className="flex items-center justify-center h-screen">
                <Loader2 className="h-16 w-16 animate-spin text-teal-600" />
            </div>
        )
    }

    return (
        <div className="space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle className="text-2xl font-bold">Profile Settings</CardTitle>
                    <CardDescription>View your specialist profile information.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className="flex items-center space-x-4">
                        <Avatar className="h-20 w-20">
                            <AvatarImage src={user.image} alt={`${user.firstName} ${user.lastName}`} />
                            <AvatarFallback className="text-3xl bg-gray-200 text-gray-700">
                                {getInitials(user.firstName, user.lastName)}
                            </AvatarFallback>
                        </Avatar>
                        <div>
                            <p className="text-lg font-semibold">{user.firstName} {user.lastName}</p>
                            <p className="text-sm text-gray-500 capitalize">{user.role?.replace('-', ' ')}</p>
                        </div>
                    </div>

                    <div className="grid gap-4 md:grid-cols-2">
                        <div className="space-y-2">
                            <Label htmlFor="firstName">First Name</Label>
                            <Input id="firstName" value={user.firstName || ''} readOnly />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="lastName">Last Name</Label>
                            <Input id="lastName" value={user.lastName || ''} readOnly />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="email">Email</Label>
                            <Input id="email" value={user.email || ''} readOnly />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="phoneNumber">Phone Number</Label>
                            <Input id="phoneNumber" value={user.phoneNumber || ''} readOnly />
                        </div>
                    </div>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>Logout</CardTitle>
                     <CardDescription>
                        You will be returned to the homepage after logging out.
                    </CardDescription>
                </CardHeader>
                <CardFooter>
                     <Button
                        variant="destructive"
                        onClick={handleLogout}
                        disabled={logoutMutation.isPending}
                    >
                        {logoutMutation.isPending ? (
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        ) : (
                            <LogOut className="mr-2 h-4 w-4" />
                        )}
                        {logoutMutation.isPending ? 'Logging out...' : 'Logout'}
                    </Button>
                </CardFooter>
            </Card>
        </div>
    )
}
