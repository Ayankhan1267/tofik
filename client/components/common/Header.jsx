'use client'

import { useState } from 'react'
import { Search, ShoppingCart, User, Menu, X, Package, Settings, LogOut } from 'lucide-react'
import useCartStore from '../../store/cartStore'
import Image from 'next/image'
import Link from 'next/link'
import CartSidebar from '../cart/CartSidebar'
import { LoginModal } from '../auth'
import { useRouter } from 'next/navigation'
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import { useLogout } from '../../hooks/useAuth'
import useUserStore from '../../store/userStore'
import HeaderCategories from './HeaderCategories'

const Header = () => {
    const [isMenuOpen, setIsMenuOpen] = useState(false)
    const [isCartOpen, setIsCartOpen] = useState(false)
    const [isLoginOpen, setIsLoginOpen] = useState(false)
    const totalItems = useCartStore((state) => state.totalItems)
    const router = useRouter()

    const { user, isAuthenticated, isLoading } = useUserStore()
    const logoutMutation = useLogout()

    const handleProfileAction = (action) => {
        switch (action) {
            case 'orders':
                router.push('/profile/orders')
                break
            case 'profile':
                router.push('/profile')
                break
            case 'logout':
                logoutMutation.mutate()
                break
            default:
                break
        }
    }

    const handleLogin = (userData) => {
        // Login is handled by the authentication hooks
        console.log('User logged in:', userData)
    }

    const handleUserIconClick = () => {
        if (isAuthenticated) {
            // User is logged in, do nothing (dropdown will open)
            return
        } else {
            // User is not logged in, open login modal
            setIsLoginOpen(true)
        }
    }

    return (
        <header className="bg-white relative z-40">
            {/* Main Header */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 ">
                <div className="flex items-center justify-between h-16">
                    {/* Logo */}
                    <Link
                        href="/"
                        className="flex-shrink-0 md:flex-none">
                        <Image
                            src="/images/logo.png"
                            alt="Logo"
                            width={80}
                            height={80}
                            quality={100}
                        />
                    </Link>

                    {/* Desktop Center - Know Your Skin Button */}
                    <div className="hidden md:flex flex-1 justify-center">
                        <button
                            onClick={() => router.push('/skin-analysis')}
                            className="bg-primary/70 hover:bg-primary/60 text-white px-8 py-2 rounded-full text-sm font-medium transition-colors duration-200 cursor-pointer hidden md:block">
                            Know Your Skin
                        </button>
                    </div>

                    {/* Mobile Search Bar */}
                    <div className="flex-1 mx-4 md:hidden">
                        <div className="relative">
                            <input
                                type="text"
                                placeholder="Search..."
                                className="w-full pl-4 pr-10 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-primary/30 focus:border-transparent"
                            />
                            <button className="absolute right-3 top-1/2 transform -translate-y-1/2">
                                <Search className="h-5 w-5 text-gray-400" />
                            </button>
                        </div>
                    </div>

                    {/* Right Side - Icons */}
                    <div className="flex items-center space-x-2 md:space-x-4">
                        {/* Desktop Search Bar */}
                        <div className="hidden md:flex items-center">
                            <div className="relative">
                                <input
                                    type="text"
                                    placeholder="Search.."
                                    className="w-64 pl-4 pr-12 py-2 border border-gray-200 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-[#D4F2F4]0 focus:border-transparent"
                                />
                                <button className="absolute right-3 top-1/2 transform -translate-y-1/2">
                                    <Search className="h-5 w-5 text-gray-400" />
                                </button>
                            </div>
                        </div>

                        {/* Cart Icon with Badge */}
                        <button
                            onClick={() => setIsCartOpen(true)}
                            className="p-2 relative flex-shrink-0">
                            <ShoppingCart className="h-6 w-6 text-gray-600" />
                            {totalItems > 0 && (
                                <span className="absolute -top-1 -right-1 bg-primary text-white text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center">
                                    {totalItems > 99 ? '99+' : totalItems}
                                </span>
                            )}
                        </button>

                        {/* Profile Dropdown - Desktop only */}
                        <div className="hidden md:block">
                            {isAuthenticated ? (
                                <DropdownMenu>
                                    <DropdownMenuTrigger asChild>
                                        <button className="p-2 hover:bg-gray-100 rounded-full transition-colors duration-200 focus:outline-none">
                                            <User className="h-6 w-6 text-gray-600" />
                                        </button>
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent
                                        align="end"
                                        className="w-56">
                                        <DropdownMenuLabel>{user?.phoneNumber || user?.firstName || 'My Account'}</DropdownMenuLabel>
                                        <DropdownMenuSeparator />
                                        <DropdownMenuItem
                                            onClick={() => handleProfileAction('profile')}
                                            className="cursor-pointer">
                                            <User className="mr-2 h-4 w-4" />
                                            <span>Profile</span>
                                        </DropdownMenuItem>
                                        <DropdownMenuItem
                                            onClick={() => handleProfileAction('orders')}
                                            className="cursor-pointer">
                                            <Package className="mr-2 h-4 w-4" />
                                            <span>My Orders</span>
                                        </DropdownMenuItem>
                                        <DropdownMenuItem className="cursor-pointer">
                                            <Settings className="mr-2 h-4 w-4" />
                                            <span>Settings</span>
                                        </DropdownMenuItem>
                                        <DropdownMenuSeparator />
                                        <DropdownMenuItem
                                            onClick={() => handleProfileAction('logout')}
                                            className="cursor-pointer text-red-600 focus:text-red-600"
                                            disabled={logoutMutation.isPending}>
                                            <LogOut className="mr-2 h-4 w-4" />
                                            <span>{logoutMutation.isPending ? 'Logging out...' : 'Logout'}</span>
                                        </DropdownMenuItem>
                                    </DropdownMenuContent>
                                </DropdownMenu>
                            ) : (
                                <button
                                    onClick={handleUserIconClick}
                                    className="p-2 hover:bg-gray-100 rounded-full transition-colors duration-200 focus:outline-none"
                                    disabled={isLoading}>
                                    <User className="h-6 w-6 text-gray-600" />
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            <CartSidebar
                isOpen={isCartOpen}
                onClose={() => setIsCartOpen(false)}
            />

            <LoginModal
                isOpen={isLoginOpen}
                onClose={() => setIsLoginOpen(false)}
                onLogin={handleLogin}
            />
        </header>
    )
}

export default Header

