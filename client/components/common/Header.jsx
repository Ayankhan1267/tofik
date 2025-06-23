'use client'

import { useState, useEffect } from 'react'
import { Search, ShoppingCart, User, Menu, X, ArrowDown, ChevronUp, Package, Settings, LogOut } from 'lucide-react'
import useCartStore from '../../store/cartStore'
import Image from 'next/image'
import { Separator } from '@/components/ui/separator'
import Link from 'next/link'
import CartSidebar from '../cart/CartSidebar'
import { LoginModal } from '../auth'
import { usePathname, useRouter } from 'next/navigation'
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'

const Header = () => {
    const [isMenuOpen, setIsMenuOpen] = useState(false)
    const [isSearchOpen, setIsSearchOpen] = useState(false)
    const [isCartOpen, setIsCartOpen] = useState(false)
    const [isLoginOpen, setIsLoginOpen] = useState(false)
    const [user, setUser] = useState(null) // null means not logged in
    const totalItems = useCartStore((state) => state.totalItems)
    const router = useRouter()
    const currentPath = usePathname()

    const navigationItems = ['Cleanser', 'Face Toner', 'Serum', 'Moisturiser', 'Sunscreen', 'Night cream', 'Body wash', 'Soap']

    // Load user data from localStorage on component mount
    useEffect(() => {
        const savedUser = localStorage.getItem('user')
        if (savedUser) {
            try {
                setUser(JSON.parse(savedUser))
            } catch (error) {
                console.error('Error parsing saved user data:', error)
                localStorage.removeItem('user')
            }
        }
    }, [])

    const handleProfileAction = (action) => {
        switch (action) {
            case 'orders':
                router.push('/orders')
                break
            case 'profile':
                router.push('/profile')
                break
            case 'logout':
                setUser(null)
                // Clear any stored user data
                localStorage.removeItem('user')
                console.log('User logged out')
                break
            default:
                break
        }
    }

    const handleLogin = (userData) => {
        setUser(userData)
        // Store user data in localStorage for persistence
        localStorage.setItem('user', JSON.stringify(userData))
        console.log('User logged in:', userData)
    }

    const handleUserIconClick = () => {
        if (user) {
            // User is logged in, do nothing (dropdown will open)
            return
        } else {
            // User is not logged in, open login modal
            setIsLoginOpen(true)
        }
    }

    return (
        <header className="bg-white shadow-sm relative">
            {/* Main Header */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 ">
                <div className="flex items-center justify-between h-16 md:h-20">
                    {/* Logo */}
                    <Link
                        href="/"
                        className="flex-shrink-0">
                        <Image
                            src="/images/logo.png"
                            alt="Logo"
                            width={100}
                            height={100}
                            quality={100}
                        />
                    </Link>

                    {/* Center - Know Your Skin Button (Hidden on mobile) */}
                    <div className="hidden md:flex flex-1 justify-center">
                        <button
                            onClick={() => router.push('/skin-analysis')}
                            className="bg-primary/70 hover:bg-primary/60 text-white px-8 py-2 rounded-full text-sm font-medium transition-colors duration-200 cursor-pointer">
                            Know Your Skin
                        </button>
                    </div>

                    {/* Right Side - Search, Cart, User */}
                    <div className="flex items-center space-x-4">
                        {/* Search Bar - Desktop */}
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

                        {/* Search Icon - Mobile */}
                        <button
                            className="md:hidden p-2"
                            onClick={() => setIsSearchOpen(!isSearchOpen)}>
                            <Search className="h-6 w-6 text-gray-600" />
                        </button>

                        {/* Cart Icon with Badge */}
                        <button
                            onClick={() => setIsCartOpen(true)}
                            className="p-2 hover:bg-gray-100 rounded-full transition-colors duration-200 relative">
                            <ShoppingCart className="h-6 w-6 text-gray-600" />
                            {totalItems > 0 && (
                                <span className="absolute -top-1 -right-1 bg-primary text-white text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center">
                                    {totalItems > 99 ? '99+' : totalItems}
                                </span>
                            )}
                        </button>

                        {/* Profile Dropdown */}
                        {user ? (
                            <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                    <button className="p-2 hover:bg-gray-100 rounded-full transition-colors duration-200 focus:outline-none">
                                        <User className="h-6 w-6 text-gray-600" />
                                    </button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent
                                    align="end"
                                    className="w-56">
                                    <DropdownMenuLabel>{user.phone ? `+91 ${user.phone}` : 'My Account'}</DropdownMenuLabel>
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
                                        className="cursor-pointer text-red-600 focus:text-red-600">
                                        <LogOut className="mr-2 h-4 w-4" />
                                        <span>Logout</span>
                                    </DropdownMenuItem>
                                </DropdownMenuContent>
                            </DropdownMenu>
                        ) : (
                            <button
                                onClick={handleUserIconClick}
                                className="p-2 hover:bg-gray-100 rounded-full transition-colors duration-200 focus:outline-none">
                                <User className="h-6 w-6 text-gray-600" />
                            </button>
                        )}

                        <button
                            className="md:hidden p-2"
                            onClick={() => setIsMenuOpen(!isMenuOpen)}>
                            {isMenuOpen ? <X className="h-6 w-6 text-gray-600" /> : <Menu className="h-6 w-6 text-gray-600" />}
                        </button>
                    </div>
                </div>

                {/* Mobile Search Bar */}
                {isSearchOpen && (
                    <div className="md:hidden pb-4">
                        <div className="relative">
                            <input
                                type="text"
                                placeholder="Search.."
                                className="w-full pl-4 pr-12 py-2 border border-gray-200 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-[#D4F2F4]0 focus:border-transparent"
                            />
                            <button className="absolute right-3 top-1/2 transform -translate-y-1/2">
                                <Search className="h-5 w-5 text-gray-400" />
                            </button>
                        </div>
                    </div>
                )}

                {/* Know Your Skin Button - Mobile */}
                <div className="md:hidden pb-4">
                    <button
                        onClick={() => router.push('/skin-analysis')}
                        className="w-full bg-primary/70  hover:bg-primary/60 text-white px-8 py-3 rounded-full text-sm font-medium transition-colors duration-200 cursor-pointer">
                        Know Your Skin
                    </button>
                </div>
            </div>

            <Separator />

            <nav
                className={` border-gray-100 ${currentPath === '/' ? 'block' : 'hidden'}`}
                onClick={() => router.push('/')}>
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="hidden md:flex items-center justify-between space-x-8 py-4">
                        {navigationItems.map((item, index) => (
                            <button
                                key={index}
                                className="text-gray-700 hover:text-teal-600 text-lg font-medium transition-colors duration-200 relative group flex items-center gap-2 cursor-pointer">
                                {item} <ChevronUp className="w-4 h-4 rotate-180 group-hover:rotate-0 transition-transform duration-200" />
                                <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-primary transition-all duration-200 group-hover:w-full"></span>
                            </button>
                        ))}
                    </div>

                    <div className="md:hidden py-4 space-y-2">
                        {navigationItems.map((item, index) => (
                            <button
                                key={index}
                                className=" w-full text-left px-4 py-3 text-gray-700 hover:text-teal-600 hover:bg-[#D4F2F4] rounded-md text-lg font-medium transition-colors duration-200 cursor-pointer flex items-center gap-2">
                                {item} <ChevronUp className="w-4 h-4 rotate-180 group-hover:rotate-0 transition-transform duration-200" />
                            </button>
                        ))}
                    </div>
                </div>
            </nav>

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

