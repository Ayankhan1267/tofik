'use client'

import { useState, useCallback, useMemo } from 'react'
import { Search, ShoppingCart, User, Package, LogOut, Command as CommandIcon, Heart, Sparkles, ChevronDown } from 'lucide-react'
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
import { Command, CommandDialog, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command'
import { useLogout } from '../../hooks/useAuth'
import useUserStore from '../../store/userStore'
import { useProducts, transformProductData } from '../../hooks/useProducts'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'

const Header = () => {
    const [isLoginOpen, setIsLoginOpen] = useState(false)
    const [searchOpen, setSearchOpen] = useState(false)
    const [searchQuery, setSearchQuery] = useState('')
    const { totalItems, isCartOpen, setCartOpen } = useCartStore()
    const router = useRouter()

    const { user, isAuthenticated, isLoading } = useUserStore()
    const logoutMutation = useLogout()

    const { data: allProducts, isLoading: isLoadingProducts } = useProducts({ limit: 100 })

    const transformedProducts = useMemo(() => {
        return allProducts?.data?.products?.map(transformProductData) || []
    }, [allProducts])

    const normalizeText = useCallback((value) => {
        if (value == null) return ''
        if (typeof value === 'string') return value.toLowerCase()
        if (typeof value === 'number' || typeof value === 'boolean') return String(value).toLowerCase()
        if (Array.isArray(value)) return value.join(' ').toLowerCase()
        if (typeof value === 'object') return Object.values(value).join(' ').toLowerCase()
        return ''
    }, [])

    const filteredProducts = useMemo(() => {
        if (!searchQuery.trim() || !transformedProducts.length) {
            return transformedProducts.slice(0, 8)
        }
        const query = searchQuery.toLowerCase().trim()
        return transformedProducts
            .filter((product) => {
                const nameMatch = normalizeText(product.name).includes(query)
                const categoryMatch = normalizeText(product.category).includes(query)
                const descriptionMatch = normalizeText(product.description).includes(query)
                return nameMatch || categoryMatch || descriptionMatch
            })
            .slice(0, 10)
    }, [searchQuery, transformedProducts, normalizeText])

    const handleSearch = useCallback((value) => {
        setSearchQuery(value)
        if (value.trim()) setSearchOpen(true)
    }, [])

    const handleProductSelect = useCallback((product) => {
        setSearchOpen(false)
        setSearchQuery('')
        router.push(`/products/${product.slug}/${product.id}`)
    }, [router])

    const handleProfileAction = (action) => {
        switch (action) {
            case 'orders': router.push('/profile/orders'); break
            case 'profile': router.push('/profile'); break
            case 'logout': logoutMutation.mutate(); break
        }
    }

    const handleUserIconClick = () => {
        if (!isAuthenticated) setIsLoginOpen(true)
    }

    const getUserInitials = () => {
        if (!user) return 'U'
        const firstName = user.firstName || user.name || ''
        const lastName = user.lastName || ''
        return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase() || 'U'
    }

    const getUserDisplayName = () => {
        if (!user) return 'Guest'
        return user.firstName || user.name || user.phoneNumber || 'User'
    }

    return (
        <header className="bg-white/95 backdrop-blur-md border-b border-gray-100 sticky top-0 z-50 shadow-sm">
            <div className="max-w-8xl mx-auto px-3 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between h-14 md:h-16 gap-2">

                    {/* Logo */}
                    <Link href="/" className="shrink-0">
                        <Image
                            src="/images/logo.png"
                            alt="Rabt Naturals"
                            width={90}
                            height={90}
                            quality={100}
                            className="w-[75px] md:w-[90px]"
                        />
                    </Link>

                    {/* Desktop Center - Know Your Skin CTA */}
                    <div className="hidden lg:flex flex-1 justify-center">
                        <button
                            onClick={() => router.push('/skin-analysis')}
                            className="group relative flex items-center gap-2 bg-gradient-to-r from-[#0197a6] to-[#017d89] text-white font-semibold px-5 py-2 rounded-full text-sm shadow-md shadow-teal-200/50 hover:shadow-teal-300/60 hover:from-[#017d89] hover:to-[#016b75] transition-all duration-200 overflow-hidden">
                            <span className="absolute inset-0 bg-white/10 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-500 skew-x-12" />
                            <Sparkles className="w-3.5 h-3.5" />
                            <span>Know Your Skin</span>
                            <span className="text-teal-200 text-xs font-normal hidden xl:inline">· Free AI Analysis</span>
                        </button>
                    </div>

                    {/* Right Side */}
                    <div className="flex items-center gap-1.5 sm:gap-2">

                        {/* Search Bar */}
                        <Button
                            variant="outline"
                            onClick={() => setSearchOpen(true)}
                            className="flex items-center gap-2 w-32 sm:w-48 lg:w-72 justify-start text-gray-400 bg-gray-50 border-gray-200 hover:bg-gray-100 text-xs sm:text-sm h-9 rounded-full px-3">
                            <Search className="h-3.5 w-3.5 shrink-0 text-gray-400" />
                            <span className="truncate hidden sm:inline">Search products...</span>
                            <span className="truncate sm:hidden">Search...</span>
                            <CommandIcon className="ml-auto h-3 w-3 hidden lg:block text-gray-300" />
                        </Button>

                        {/* Wishlist - Mobile */}
                        <button
                            onClick={() => router.push('/wishlist')}
                            className="lg:hidden flex items-center justify-center w-9 h-9 rounded-full hover:bg-gray-100 transition-colors">
                            <Heart className="w-5 h-5 text-gray-700" />
                        </button>

                        {/* Cart */}
                        <button
                            onClick={() => setCartOpen(true)}
                            className="relative flex items-center justify-center w-9 h-9 rounded-full hover:bg-gray-100 transition-colors">
                            <ShoppingCart className="h-5 w-5 text-gray-700" />
                            {totalItems > 0 && (
                                <span className="absolute -top-0.5 -right-0.5 h-4.5 w-4.5 min-w-[18px] rounded-full bg-[#0197a6] flex items-center justify-center text-[10px] font-bold text-white px-1">
                                    {totalItems > 99 ? '99+' : totalItems}
                                </span>
                            )}
                        </button>

                        {/* User Profile - Desktop */}
                        <div className="hidden lg:block">
                            {isAuthenticated ? (
                                <DropdownMenu>
                                    <DropdownMenuTrigger asChild>
                                        <button className="flex items-center gap-1.5 px-2 py-1 rounded-full hover:bg-gray-100 transition-colors">
                                            <Avatar className="h-7 w-7">
                                                <AvatarImage src={user?.avatar || user?.profileImage} alt={getUserDisplayName()} />
                                                <AvatarFallback className="bg-[#0197a6]/10 text-[#0197a6] font-semibold text-xs">
                                                    {getUserInitials()}
                                                </AvatarFallback>
                                            </Avatar>
                                            <ChevronDown className="w-3 h-3 text-gray-500" />
                                        </button>
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent align="end" className="w-52 rounded-xl shadow-lg border-gray-100">
                                        <DropdownMenuLabel className="font-semibold text-gray-800 py-2">{getUserDisplayName()}</DropdownMenuLabel>
                                        <DropdownMenuSeparator />
                                        <DropdownMenuItem onClick={() => handleProfileAction('profile')} className="cursor-pointer rounded-lg my-0.5">
                                            <User className="mr-2 h-4 w-4 text-gray-500" />
                                            <span>My Profile</span>
                                        </DropdownMenuItem>
                                        <DropdownMenuItem onClick={() => handleProfileAction('orders')} className="cursor-pointer rounded-lg my-0.5">
                                            <Package className="mr-2 h-4 w-4 text-gray-500" />
                                            <span>My Orders</span>
                                        </DropdownMenuItem>
                                        <DropdownMenuSeparator />
                                        <DropdownMenuItem
                                            onClick={() => handleProfileAction('logout')}
                                            className="cursor-pointer text-red-600 focus:text-red-600 rounded-lg my-0.5"
                                            disabled={logoutMutation.isPending}>
                                            <LogOut className="mr-2 h-4 w-4" />
                                            <span>{logoutMutation.isPending ? 'Logging out...' : 'Logout'}</span>
                                        </DropdownMenuItem>
                                    </DropdownMenuContent>
                                </DropdownMenu>
                            ) : (
                                <button
                                    onClick={handleUserIconClick}
                                    disabled={isLoading}
                                    className="flex items-center gap-1.5 text-sm font-medium text-gray-700 hover:text-[#0197a6] px-3 py-1.5 rounded-full border border-gray-200 hover:border-[#0197a6]/30 hover:bg-teal-50/50 transition-all duration-200">
                                    <User className="h-4 w-4" />
                                    <span>Login</span>
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* Search Command Dialog */}
            <CommandDialog className="max-w-2xl" open={searchOpen} onOpenChange={setSearchOpen}>
                <CommandInput
                    placeholder="Search products..."
                    value={searchQuery}
                    onValueChange={handleSearch}
                />
                <CommandList>
                    <CommandEmpty>
                        {isLoadingProducts ? (
                            <div className="py-6 text-center text-sm">
                                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-[#0197a6] mx-auto mb-2" />
                                Loading products...
                            </div>
                        ) : searchQuery ? (
                            <div className="py-6 text-center text-sm">No products found for "{searchQuery}"</div>
                        ) : (
                            <div className="py-6 text-center text-sm">Start typing to search products</div>
                        )}
                    </CommandEmpty>
                    {filteredProducts.length > 0 && (
                        <CommandGroup heading={searchQuery ? 'Search Results' : 'Top Products'}>
                            {filteredProducts.map((product) => (
                                <CommandItem
                                    key={product.id}
                                    onSelect={() => handleProductSelect(product)}
                                    className="flex items-center space-x-3 p-3 cursor-pointer rounded-xl mx-1 my-0.5">
                                    <div className="relative w-12 h-12 rounded-xl overflow-hidden bg-gray-50 shrink-0">
                                        {product.image ? (
                                            <Image src={product.image} alt={product.name} fill className="object-cover" />
                                        ) : (
                                            <div className="w-full h-full bg-gray-100 flex items-center justify-center">
                                                <Package className="h-5 w-5 text-gray-400" />
                                            </div>
                                        )}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <p className="text-sm font-semibold truncate text-gray-800">{product.name}</p>
                                        <p className="text-xs text-gray-400 capitalize">{product.category}</p>
                                        <div className="flex items-center gap-2 mt-0.5">
                                            <span className="text-sm font-bold text-[#0197a6]">₹{product.price}</span>
                                            {product.originalPrice && product.originalPrice !== product.price && (
                                                <span className="text-xs text-gray-400 line-through">₹{product.originalPrice}</span>
                                            )}
                                        </div>
                                    </div>
                                </CommandItem>
                            ))}
                        </CommandGroup>
                    )}
                </CommandList>
            </CommandDialog>

            <CartSidebar isOpen={isCartOpen} onClose={() => setCartOpen(false)} />
            <LoginModal isOpen={isLoginOpen} onClose={() => setIsLoginOpen(false)} onLogin={() => {}} />
        </header>
    )
}

export default Header
