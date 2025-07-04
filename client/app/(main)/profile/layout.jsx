'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Package, History, User, MapPin, UserCheck, Heart, Calendar, Stethoscope, Bell, LogOut, ChevronRight } from 'lucide-react'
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
            label: 'My Order',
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

    return (
        <AuthGuard>
            <div className="min-h-screen bg-gray-50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                    <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
                        {/* Sidebar Navigation */}
                        <div className="lg:col-span-1">
                            <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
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

