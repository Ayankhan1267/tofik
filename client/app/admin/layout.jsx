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
    Star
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
        isActive: (path) => path === '/admin'
    },
    {
        title: 'Products',
        icon: Package,
        href: '/admin/products',
        isActive: (path) => path.startsWith('/admin/products'),
        subItems: [
            { title: 'All Products', href: '/admin/products', icon: Eye },
            { title: 'Add Product', href: '/admin/products/add', icon: Plus }
        ]
    },
    {
        title: 'Orders',
        icon: ShoppingCart,
        href: '/admin/orders',
        isActive: (path) => path.startsWith('/admin/orders')
    },
    {
        title: 'Customers',
        icon: Users,
        href: '/admin/customers',
        isActive: (path) => path.startsWith('/admin/customers')
    },
    {
        title: 'Reviews',
        icon: MessageSquare,
        href: '/admin/reviews',
        isActive: (path) => path.startsWith('/admin/reviews')
    },
    {
        title: 'Coupons',
        icon: Tag,
        href: '/admin/coupons',
        isActive: (path) => path.startsWith('/admin/coupons')
    },
    {
        title: 'Analytics',
        icon: BarChart3,
        href: '/admin/analytics',
        isActive: (path) => path.startsWith('/admin/analytics')
    },
    {
        title: 'Inventory',
        icon: Store,
        href: '/admin/inventory/low-stock',
        isActive: (path) => path.startsWith('/admin/inventory'),
        subItems: [
            { title: 'Low Stock Alerts', href: '/admin/inventory/low-stock', icon: AlertTriangle },
            { title: 'Stock Summary', href: '/admin/inventory/stock-summary', icon: Package }
        ]
    },
    {
        title: 'Banners',
        icon: Image,
        href: '/admin/banners',
        isActive: (path) => path.startsWith('/admin/banners'),
        subItems: [
            { title: 'All Banners', href: '/admin/banners', icon: Eye },
            { title: 'Add Banner', href: '/admin/banners/add', icon: Plus }
        ]
    }
]

export default function AdminLayout({ children }) {
    const router = useRouter()
    const pathname = usePathname()
    const { isAuthenticated, user, isLoading } = useIsAuthenticated()
    const { isAdmin } = useUserStore()
    const logoutMutation = useLogout()

    useEffect(() => {
        // If not loading and not authenticated, redirect to home
        if (!isLoading && !isAuthenticated) {
            toast.error('Login required')
            router.push('/')
            return
        }

        // If authenticated but not admin, redirect to home
        if (!isLoading && isAuthenticated && user && !isAdmin()) {
            toast.error('Access denied')
            router.push('/')
            return
        }
    }, [isAuthenticated, user, isLoading, router, isAdmin])

    // Show loading while checking authentication
    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-teal-600"></div>
            </div>
        )
    }

    // Don't render admin content if not authenticated or not admin
    if (!isAuthenticated || !isAdmin()) {
        return null
    }

    const handleLogout = () => {
        logoutMutation.mutate()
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
                                        {sidebarItems.map((item) => (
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
                                                        {item.subItems.map((subItem) => (
                                                            <SidebarMenuSubItem key={subItem.href}>
                                                                <SidebarMenuSubButton
                                                                    asChild
                                                                    className={cn(
                                                                        'px-3 py-2 text-sm rounded-md',
                                                                        pathname === subItem.href
                                                                            ? 'bg-teal-100 text-teal-800'
                                                                            : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
                                                                    )}>
                                                                    <Link
                                                                        href={subItem.href}
                                                                        className="flex items-center gap-2">
                                                                        <subItem.icon className="w-4 h-4" />
                                                                        {subItem.title}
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

