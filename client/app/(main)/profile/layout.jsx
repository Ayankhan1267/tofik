'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Package, History, User, MapPin, UserCheck, Heart, Calendar, Bell, LogOut, ChevronRight, ArrowLeft } from 'lucide-react'
import { useLogout } from '@/hooks/useAuth'
import AuthGuard from '@/components/auth/AuthGuard'

const ProfileLayout = ({ children }) => {
    const pathname = usePathname()
    const logoutMutation = useLogout()

    const handleLogout = () => {
        logoutMutation.mutate()
    }

    const navigationItems = [
        {
            icon: Package,
            label: 'My Orders',
            href: '/profile/orders',
            path: 'orders'
        },
        {
            icon: History,
            label: 'Order History',
            href: '/profile/order-history',
            path: 'order-history'
        },
        {
            icon: User,
            label: 'Account Details',
            href: '/profile/account',
            path: 'account'
        },
        {
            icon: MapPin,
            label: 'My Addresses',
            href: '/profile/addresses',
            path: 'addresses'
        },
        {
            icon: UserCheck,
            label: 'Skin Profile',
            href: '/profile/skin-profile',
            path: 'skin-profile'
        },
        {
            icon: Heart,
            label: 'Saved Routines',
            href: '/profile/saved-routines',
            path: 'saved-routines'
        },
        {
            icon: Calendar,
            label: 'Skin Stylist',
            href: '/profile/skin-stylist',
            path: 'skin-stylist'
        },
        {
            icon: Bell,
            label: 'Update Reminder',
            href: '/profile/reminders',
            path: 'reminders'
        },
        {
            icon: Package,
            label: 'My Subscription',
            href: '/profile/subscription',
            path: 'subscription'
        }
    ]

    const isActive = (path) => {
        return pathname.includes(path)
    }

    const getCurrentPageTitle = () => {
        const currentItem = navigationItems.find((item) => isActive(item.path))
        return currentItem ? currentItem.label : 'My Account'
    }

    return (
        <AuthGuard>
            <div className="min-h-screen bg-gray-50">
                {/* Mobile Header */}
                <div className="lg:hidden bg-white border-b border-gray-200 sticky top-0 z-40">
                    <div className="flex items-center justify-between px-4 py-3">
                        <div className="flex items-center space-x-3">
                            <Link
                                href="/"
                                className="p-1 hover:bg-gray-100 rounded-full transition-colors">
                                <ArrowLeft className="h-5 w-5 text-gray-600" />
                            </Link>
                            <h1 className="text-lg font-semibold text-gray-900">{getCurrentPageTitle()}</h1>
                        </div>
                        <button
                            onClick={handleLogout}
                            className="flex items-center space-x-2 px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50 rounded-lg transition-colors">
                            <LogOut className="h-4 w-4" />
                            <span className="hidden sm:inline">Logout</span>
                        </button>
                    </div>
                </div>

                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 lg:py-8">
                    <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 lg:gap-8">
                        {/* Desktop Sidebar Navigation */}
                        <div className="hidden lg:block lg:col-span-1">
                            <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden sticky top-8">
                                <div className="p-6 border-b border-gray-200">
                                    <h2 className="text-lg font-semibold text-gray-900">My Account</h2>
                                </div>
                                <nav className="p-2">
                                    {navigationItems.map((item, index) => {
                                        const Icon = item.icon
                                        return (
                                            <Link
                                                key={index}
                                                href={item.href}
                                                className={`flex items-center justify-between px-4 py-3 rounded-lg text-sm font-medium transition-colors duration-200 mb-1 ${
                                                    isActive(item.path)
                                                        ? 'bg-primary/10 text-primary border-r-2 border-primary'
                                                        : 'text-gray-700 hover:bg-gray-50 hover:text-primary'
                                                }`}>
                                                <div className="flex items-center space-x-3">
                                                    <Icon className="h-5 w-5" />
                                                    <span>{item.label}</span>
                                                </div>
                                                <ChevronRight className="h-4 w-4" />
                                            </Link>
                                        )
                                    })}

                                    {/* Logout */}
                                    <button
                                        onClick={handleLogout}
                                        className="cursor-pointer w-full flex items-center justify-between px-4 py-3 rounded-lg text-sm font-medium text-red-600 hover:bg-red-50 transition-colors duration-200 mt-4">
                                        <div className="flex items-center space-x-3">
                                            <LogOut className="h-5 w-5" />
                                            <span>Logout</span>
                                        </div>
                                    </button>
                                </nav>
                            </div>
                        </div>

                        {/* Mobile Navigation Tabs */}
                        <div className="lg:hidden mb-6">
                            <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
                                <div className="flex overflow-x-auto scrollbar-hide">
                                    {navigationItems.slice(0, 4).map((item, index) => {
                                        const Icon = item.icon
                                        return (
                                            <Link
                                                key={index}
                                                href={item.href}
                                                className={`flex-shrink-0 flex flex-col items-center justify-center px-4 py-3 min-w-[80px] text-xs font-medium transition-colors duration-200 ${
                                                    isActive(item.path)
                                                        ? 'bg-primary/10 text-primary border-b-2 border-primary'
                                                        : 'text-gray-600 hover:bg-gray-50 hover:text-primary'
                                                }`}>
                                                <Icon className="h-5 w-5 mb-1" />
                                                <span className="text-center leading-tight">{item.label}</span>
                                            </Link>
                                        )
                                    })}
                                </div>
                            </div>

                            {/* Logout Button for Mobile */}
                            <div className="mt-3">
                                <button
                                    onClick={handleLogout}
                                    className="block w-full bg-white rounded-lg shadow-sm border border-gray-200 p-4 text-sm font-medium text-red-600 hover:bg-red-50 transition-colors">
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center space-x-3">
                                            <LogOut className="h-5 w-5" />
                                            <span>Logout</span>
                                        </div>
                                        <ChevronRight className="h-4 w-4" />
                                    </div>
                                </button>
                            </div>
                        </div>

                        {/* Main Content */}
                        <div className="lg:col-span-3">
                            <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">{children}</div>
                        </div>
                    </div>
                </div>
            </div>
        </AuthGuard>
    )
}

export default ProfileLayout

