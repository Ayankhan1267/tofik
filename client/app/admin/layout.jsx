'use client'

import { useState, useEffect } from 'react'
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    SidebarMenuSub,
    SidebarMenuSubButton,
    SidebarMenuSubItem,
    SidebarProvider,
    SidebarTrigger,
    SidebarSeparator,
    SidebarGroupLabel,
    SidebarGroup,
    SidebarGroupContent
} from '@/components/ui/sidebar'
import { AdminBreadcrumb } from '@/components/admin/AdminBreadcrumb'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import AdminGuard from '@/components/admin/AdminGuard'
import useUserStore from '@/store/userStore'
import { useLogout, useIsAuthenticated } from '@/hooks/useAuth'
import { USER_ROLES, PERMISSIONS, hasPermission, canAccessRoute, ROUTE_PERMISSIONS } from '@/lib/rolePermissions'
import {
    LayoutDashboard,
    Package,
    FolderTree,
    Plus,
    Settings,
    LogOut,
    User,
    BarChart3,
    ShoppingCart,
    Users,
    TrendingUp,
    Eye,
    Edit,
    Tag,
    AlertTriangle,
    Image,
    Store,
    MessageSquare,
    Star,
    UserCog,
    Stethoscope,
    ClipboardList,
    Video
} from 'lucide-react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { cn } from '@/lib/utils'
import { toast } from 'sonner'

const sidebarItems = [
    {
        title: 'Dashboard',
        icon: LayoutDashboard,
        href: '/admin',
        isActive: (path) => path === '/admin',
        permissions: [PERMISSIONS.DASHBOARD_READ]
    },
    {
        title: 'Products',
        icon: Package,
        href: '/admin/products',
        isActive: (path) => path.startsWith('/admin/products'),
        permissions: [PERMISSIONS.PRODUCTS_READ],
        subItems: [
            {
                title: 'All Products',
                href: '/admin/products',
                icon: Eye,
                permissions: [PERMISSIONS.PRODUCTS_READ]
            },
            {
                title: 'Add Product',
                href: '/admin/products/add',
                icon: Plus,
                permissions: [PERMISSIONS.PRODUCTS_CREATE]
            }
        ]
    },
    {
        title: 'Orders',
        icon: ShoppingCart,
        href: '/admin/orders',
        isActive: (path) => path.startsWith('/admin/orders'),
        permissions: [PERMISSIONS.ORDERS_READ]
    },
    {
        title: 'Customers',
        icon: Users,
        href: '/admin/customers',
        isActive: (path) => path.startsWith('/admin/customers'),
        permissions: [PERMISSIONS.CUSTOMERS_READ]
    },
    {
        title: 'Reviews',
        icon: MessageSquare,
        href: '/admin/reviews',
        isActive: (path) => path.startsWith('/admin/reviews'),
        permissions: [PERMISSIONS.REVIEWS_READ]
    },
    {
        title: 'Coupons',
        icon: Tag,
        href: '/admin/coupons',
        isActive: (path) => path.startsWith('/admin/coupons'),
        permissions: [PERMISSIONS.COUPONS_READ]
    },
    {
        title: 'Analytics',
        icon: BarChart3,
        href: '/admin/analytics',
        isActive: (path) => path.startsWith('/admin/analytics'),
        permissions: [PERMISSIONS.ANALYTICS_READ]
    },
    {
        title: 'Inventory',
        icon: Store,
        href: '/admin/inventory/low-stock',
        isActive: (path) => path.startsWith('/admin/inventory'),
        permissions: [PERMISSIONS.INVENTORY_READ],
        subItems: [
            {
                title: 'Low Stock Alerts',
                href: '/admin/inventory/low-stock',
                icon: AlertTriangle,
                permissions: [PERMISSIONS.INVENTORY_READ]
            },
            {
                title: 'Stock Summary',
                href: '/admin/inventory/stock-summary',
                icon: Package,
                permissions: [PERMISSIONS.INVENTORY_READ]
            }
        ]
    },
    {
        title: 'Banners',
        icon: Image,
        href: '/admin/banners',
        isActive: (path) => path.startsWith('/admin/banners'),
        permissions: [PERMISSIONS.BANNERS_READ],
        subItems: [
            {
                title: 'All Banners',
                href: '/admin/banners',
                icon: Eye,
                permissions: [PERMISSIONS.BANNERS_READ]
            },
            {
                title: 'Add Banner',
                href: '/admin/banners/add',
                icon: Plus,
                permissions: [PERMISSIONS.BANNERS_CREATE]
            }
        ]
    },
    {
        title: 'Team Management',
        icon: UserCog,
        href: '/admin/team',
        isActive: (path) => path.startsWith('/admin/team'),
        permissions: [PERMISSIONS.TEAM_READ],
        requiresRole: [USER_ROLES.ADMIN, USER_ROLES.SITE_ADMIN],
        subItems: [
            {
                title: 'All Team Members',
                href: '/admin/team',
                icon: Eye,
                permissions: [PERMISSIONS.TEAM_READ]
            },
            {
                title: 'Add Team Member',
                href: '/admin/team/add',
                icon: Plus,
                permissions: [PERMISSIONS.TEAM_CREATE]
            }
        ]
    },
    {
        title: 'Specialists',
        icon: Stethoscope,
        href: '/admin/specialists',
        isActive: (path) => path.startsWith('/admin/specialists'),
        permissions: [PERMISSIONS.SPECIALISTS_READ],
        requiresRole: [USER_ROLES.ADMIN, USER_ROLES.SITE_ADMIN],
        subItems: [
            {
                title: 'All Specialists',
                href: '/admin/specialists',
                icon: Eye,
                permissions: [PERMISSIONS.SPECIALISTS_READ]
            },
            {
                title: 'Add Specialist',
                href: '/admin/specialists/add',
                icon: Plus,
                permissions: [PERMISSIONS.SPECIALISTS_CREATE]
            }
        ]
    },
    {
        title: 'Consultations',
        icon: ClipboardList,
        href: '/admin/consultations',
        isActive: (path) => path.startsWith('/admin/consultations'),
        permissions: [PERMISSIONS.CONSULTATIONS_READ]
    },
    {
        title: 'Sessions',
        icon: Video,
        href: '/admin/sessions',
        isActive: (path) => path.startsWith('/admin/sessions'),
        permissions: [PERMISSIONS.SESSIONS_READ]
    }
]

export default function AdminLayout({ children }) {
    const router = useRouter()
    const pathname = usePathname()
    const { isAuthenticated, user, isLoading } = useIsAuthenticated()
    const { isAdminUser, hasRole, hasAnyRole, getUserRole } = useUserStore()
    const logoutMutation = useLogout()
    const [isClient, setIsClient] = useState(false)

    useEffect(() => {
        setIsClient(true)
    }, [])

    const userHasPermission = (permissions) => {
        if (!user) return false
        const userRole = getUserRole()
        if (!userRole) return false

        // Admin has all permissions
        if (userRole === USER_ROLES.ADMIN) return true

        // If no permissions required, allow access
        if (!permissions || permissions.length === 0) return true

        // Check if user has any of the required permissions
        return permissions.some(permission => hasPermission(userRole, permission))
    }

    const canShowMenuItem = (item) => {
        // Check role requirements first
        if (item.requiresRole && !hasAnyRole(item.requiresRole)) {
            return false
        }

        // Check permission requirements
        if (item.permissions && !userHasPermission(item.permissions)) {
            return false
        }

        return true
    }

    useEffect(() => {
        // If not loading and not authenticated, redirect to home
        if (!isLoading && !isAuthenticated) {
            toast.error('Login required')
            router.push('/')
            return
        }
    }, [isAuthenticated, isLoading, router])

    // Show loading while checking authentication or before client has mounted
    if (!isClient || isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-teal-600"></div>
            </div>
        )
    }

    // Don't render admin content if not authenticated
    if (!isAuthenticated) {
        return null
    }

    const handleLogout = () => {
        logoutMutation.mutate()
        router.push('/')
    }

    return (
        <AdminGuard>
            <SidebarProvider>
                <div className="flex min-h-screen w-full bg-gray-50/50">
                    <Sidebar className="border-r bg-white shadow-sm">
                        <SidebarHeader className="px-6 py-4 border-b">
                            <div className="flex items-center gap-3">
                                <div className="w-8 h-8 bg-gradient-to-br from-teal-600 to-teal-700 rounded-lg flex items-center justify-center">
                                    <span className="text-white font-bold text-sm">R</span>
                                </div>
                                <div>
                                    <h2 className="font-semibold text-gray-900">Rabt Naturals</h2>
                                    <p className="text-xs text-gray-500">Admin Panel</p>
                                </div>
                            </div>
                        </SidebarHeader>

                        <SidebarContent className="px-3 py-4">
                            <SidebarGroup>
                                <SidebarGroupContent>
                                    <SidebarMenu>
                                        {sidebarItems.filter(canShowMenuItem).map((item) => (
                                            <SidebarMenuItem key={item.href}>
                                                <SidebarMenuButton
                                                    asChild
                                                    className={cn(
                                                        'w-full justify-start gap-3 px-3 py-2.5 text-sm font-medium rounded-lg transition-all duration-200',
                                                        item.isActive(pathname)
                                                            ? 'bg-teal-50 text-teal-700 border border-teal-200'
                                                            : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                                                    )}>
                                                    <Link
                                                        href={item.href}
                                                        className="flex items-center gap-3 w-full">
                                                        <item.icon className="w-5 h-5" />
                                                        <span>{item.title}</span>
                                                    </Link>
                                                </SidebarMenuButton>

                                                {item.subItems && item.isActive(pathname) && (
                                                    <SidebarMenuSub className="ml-4 mt-1">
                                                        {item.subItems.filter(subItem =>
                                                            !subItem.permissions || userHasPermission(subItem.permissions)
                                                        ).map((subItem) => (
                                                            <SidebarMenuSubItem key={subItem.href}>
                                                                <SidebarMenuSubButton
                                                                    asChild
                                                                    className={cn(
                                                                        'px-3 py-2 text-sm rounded-md min-h-[36px] whitespace-normal leading-tight',
                                                                        pathname === subItem.href
                                                                            ? 'bg-teal-100 text-teal-800'
                                                                            : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
                                                                    )}>
                                                                    <Link
                                                                        href={subItem.href}
                                                                        className="flex items-start gap-2 w-full py-1">
                                                                        <subItem.icon className="w-4 h-4 mt-0.5 flex-shrink-0" />
                                                                        <span className="flex-1 text-left break-words">
                                                                            {subItem.title}
                                                                        </span>
                                                                    </Link>
                                                                </SidebarMenuSubButton>
                                                            </SidebarMenuSubItem>
                                                        ))}
                                                    </SidebarMenuSub>
                                                )}
                                            </SidebarMenuItem>
                                        ))}
                                    </SidebarMenu>
                                </SidebarGroupContent>
                            </SidebarGroup>

                            <SidebarSeparator className="my-4" />

                            <SidebarGroup>
                                <SidebarGroupContent>
                                    <SidebarMenu>
                                        <SidebarMenuItem>
                                            <SidebarMenuButton
                                                asChild
                                                className="gap-3 px-3 py-2.5 text-sm font-medium rounded-lg text-gray-600 hover:bg-gray-50 hover:text-gray-900">
                                                <Link
                                                    href="/admin/settings"
                                                    className="flex items-center gap-3 w-full">
                                                    <Settings className="w-5 h-5" />
                                                    <span>Settings</span>
                                                </Link>
                                            </SidebarMenuButton>
                                        </SidebarMenuItem>
                                    </SidebarMenu>
                                </SidebarGroupContent>
                            </SidebarGroup>
                        </SidebarContent>

                        <SidebarFooter className="px-6 py-4 border-t">
                            <div className="flex items-center gap-3">
                                <Avatar className="w-8 h-8">
                                    <AvatarImage src="/images/avatar.png" />
                                    <AvatarFallback className="bg-teal-100 text-teal-700">
                                        {user?.firstName ? user.firstName.charAt(0).toUpperCase() : 'AD'}
                                    </AvatarFallback>
                                </Avatar>
                                <div className="flex-1 min-w-0">
                                    <p className="text-sm font-medium text-gray-900 truncate">
                                        {user?.firstName ? `${user.firstName} ${user.lastName || ''}`.trim() : 'Admin User'}
                                    </p>
                                    <p className="text-xs text-gray-500 truncate">{user?.email || user?.phoneNumber || 'admin@rabtnaturals.com'}</p>
                                </div>
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={handleLogout}
                                    disabled={logoutMutation.isPending}
                                    className="text-gray-500 hover:text-gray-700">
                                    <LogOut className="w-4 h-4" />
                                </Button>
                            </div>
                        </SidebarFooter>
                    </Sidebar>

                    <div className="flex-1 flex flex-col overflow-hidden">
                        <header className="bg-white border-b shadow-sm px-6 py-4">
                            <div className="flex items-center gap-4">
                                <SidebarTrigger className="lg:hidden" />

                                <AdminBreadcrumb />

                                <div className="ml-auto">
                                    <Button
                                        asChild
                                        className="">
                                        <Link
                                            href="/admin/products/add"
                                            className="flex items-center gap-2">
                                            <Plus className="w-4 h-4" />
                                            Add Product
                                        </Link>
                                    </Button>
                                </div>
                            </div>
                        </header>

                        <main className="flex-1 overflow-auto bg-gray-50/50 p-6">{children}</main>
                    </div>
                </div>
            </SidebarProvider>
        </AdminGuard>
    )
}

