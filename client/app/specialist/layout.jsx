    'use client'

import { useState, useEffect } from 'react'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from '@/components/ui/sheet'
import SpecialistGuard from '@/components/specialist/SpecialistGuard'
import useUserStore from '@/store/userStore'
import { useLogout, useGetProfile } from '@/hooks/useAuth'
import { USER_ROLES } from '@/lib/rolePermissions'
import {
    LayoutDashboard,
    Users,
    Settings,
    LogOut,
    Menu,
    X,
    IndianRupee,
} from 'lucide-react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { cn } from '@/lib/utils'
import { toast } from 'sonner'
import Image from 'next/image'

const sidebarItems = [
    {
        title: 'Dashboard',
        icon: LayoutDashboard,
        href: '/specialist',
        isActive: (path) => path === '/specialist'
    },
    {
        title: 'My Patients',
        icon: Users,
        href: '/specialist/my-patients',
        isActive: (path) => path.startsWith('/specialist/my-patients')
    },
    {
        title: 'Payouts',
        icon: IndianRupee,
        href: '/specialist/payouts',
        isActive: (path) => path.startsWith('/specialist/payouts')
    },
    {
        title: 'Settings',
        icon: Settings,
        href: '/specialist/settings',
        isActive: (path) => path.startsWith('/specialist/settings')
    }
]

export default function SpecialistLayout({ children }) {
    const router = useRouter()
    const pathname = usePathname()
    const { user: userFromStore } = useUserStore()
    const logoutMutation = useLogout()
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
    const [isClient, setIsClient] = useState(false)

    const { data: profileData } = useGetProfile()
    const user = profileData?.data || userFromStore

    useEffect(() => {
        setIsClient(true)
    }, [])

    const handleLogout = async () => {
        try {
            await logoutMutation.mutateAsync()
            router.push('/profile/account')
        } catch (error) {
            toast.error('Failed to logout')
        }
    }

    const getInitials = () => {
        if (user?.firstName && user?.lastName) {
            return `${user.firstName.charAt(0)}${user.lastName.charAt(0)}`.toUpperCase()
        }
        return 'SP'
    }

    const SidebarContent = () => (
        <div className="flex h-full flex-col">
            {/* Logo */}
            <div className="flex h-fit p-2 px-4 border-b border-gray-200">
                <Link href="/specialist" className="flex items-start" onClick={() => setMobileMenuOpen(false)}>
                    <Image
                        src="/images/logo.png"
                        alt="Logo"
                        width={100}
                        height={100}
                        quality={100}
                    />
                </Link>
            </div>

            {/* User Profile */}
            <div className="p-4 border-b border-gray-200">
                <div className="flex flex-col items-center gap-3">
                    <Avatar className="w-16 h-16">
                        <AvatarImage src={user?.image} />
                        <AvatarFallback className="bg-teal-100 text-teal-700">
                            {getInitials()}
                        </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900 truncate">
                            {user?.firstName} {user?.lastName}
                        </p>
                        <p className="text-xs text-gray-500 truncate">{user?.email}</p>
                    </div>
                </div>
            </div>

            {/* Navigation */}
            <nav className="flex-1 space-y-1 p-4">
                {sidebarItems.map((item) => {
                    const Icon = item.icon
                    const isActive = item.isActive(pathname)

                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            onClick={() => setMobileMenuOpen(false)}
                            className={cn(
                                'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                                isActive
                                    ? 'bg-teal-50 text-teal-700'
                                    : 'text-gray-700 hover:bg-gray-100 hover:text-gray-900'
                            )}
                        >
                            <Icon className="h-5 w-5" />
                            {item.title}
                        </Link>
                    )
                })}
            </nav>

            {/* Logout */}
            <div className="p-4 border-t border-gray-200">
                <Button
                    variant="ghost"
                    className="w-full justify-start text-red-600 hover:text-red-700 hover:bg-red-50"
                    onClick={handleLogout}
                    disabled={logoutMutation.isPending}
                >
                    <LogOut className="mr-3 h-5 w-5" />
                    {logoutMutation.isPending ? 'Logging out...' : 'Logout'}
                </Button>
            </div>
        </div>
    )


    if (isClient && user && (user.isActive === false || user.isDeleted === true)) {
        return (
            <div className="flex h-screen w-screen flex-col items-center justify-center bg-gray-50 p-4 text-center">
                <Image
                    src="/images/logo.png"
                    alt="Logo"
                    width={150}
                    height={150}
                    quality={100}
                    className="mb-8"
                />
                <h1 className="mb-4 text-2xl font-bold text-gray-800">Account Deactivated or Deleted</h1>
                <p className="mb-6 text-gray-600">
                    Your account has been deactivated or deleted by the administrator. Please contact support for further assistance.
                </p>
                <Button
                    variant="destructive"
                    onClick={handleLogout}
                    disabled={logoutMutation.isPending}
                >
                    <LogOut className="mr-2 h-4 w-4" />
                    {logoutMutation.isPending ? 'Logging out...' : 'Logout'}
                </Button>
            </div>
        )
    }

    return (
        <SpecialistGuard>
            <div className="min-h-screen bg-gray-50">
                {/* Mobile Header */}
                <div className="lg:hidden fixed top-0 left-0 right-0 z-50 bg-white border-b border-gray-200 px-4 py-3">
                    <div className="flex items-center justify-between">
                        <Link href="/specialist" className="flex items-center">
                            <Image
                                src="/images/logo.png"
                                alt="Logo"
                                width={100}
                                height={40}
                                quality={100}
                                className="h-10 w-auto"
                            />
                        </Link>
                        <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
                            <SheetTrigger asChild>
                                <Button variant="ghost" size="icon">
                                    <Menu className="h-6 w-6" />
                                </Button>
                            </SheetTrigger>
                            <SheetContent side="left" className="w-64 p-0">
                                <SheetTitle className="sr-only">Navigation Menu</SheetTitle>
                                <SidebarContent />
                            </SheetContent>
                        </Sheet>
                    </div>
                </div>

                {/* Desktop Sidebar */}
                <aside className="hidden lg:fixed lg:left-0 lg:top-0 lg:z-40 lg:h-screen lg:w-64 lg:block bg-white border-r border-gray-200">
                    <SidebarContent />
                </aside>

                {/* Main Content */}
                <main className="pt-20 lg:pt-0 lg:pl-64">
                    <div className="p-4 lg:p-8">{children}</div>
                </main>
            </div>
        </SpecialistGuard>
    )
}
