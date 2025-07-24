'use client'

import { useState, useCallback, useMemo } from 'react'
import { Search, ShoppingCart, User, Menu, X, Package, Settings, LogOut, Command as CommandIcon } from 'lucide-react'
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
    const [isMenuOpen, setIsMenuOpen] = useState(false)
    const [isLoginOpen, setIsLoginOpen] = useState(false)
    const [searchOpen, setSearchOpen] = useState(false)
    const [searchQuery, setSearchQuery] = useState('')
    const { totalItems, isCartOpen, setCartOpen } = useCartStore()
    const router = useRouter()

    const { user, isAuthenticated, isLoading } = useUserStore()
    const logoutMutation = useLogout()

    // Fetch all products once for client-side search
    const { data: allProducts, isLoading: isLoadingProducts } = useProducts({
        limit: 100 // Fetch more products for better search results
    })

    // Transform all products
    const transformedProducts = useMemo(() => {
        return allProducts?.data?.products?.map(transformProductData) || []
    }, [allProducts])

    // Client-side search functionality
    const filteredProducts = useMemo(() => {
        if (!searchQuery.trim() || !transformedProducts.length) {
            // Show top products when no search query
            return transformedProducts.slice(0, 8)
        }

        const query = searchQuery.toLowerCase().trim()
        return transformedProducts
            .filter((product) => {
                const nameMatch = product.name?.toLowerCase().includes(query)
                const categoryMatch = product.category?.toLowerCase().includes(query)
                const descriptionMatch = product.description?.toLowerCase().includes(query)
                return nameMatch || categoryMatch || descriptionMatch
            })
            .slice(0, 10) // Limit results to 10
    }, [searchQuery, transformedProducts])

    const handleSearch = useCallback((value) => {
        setSearchQuery(value)
        if (value.trim()) {
            setSearchOpen(true)
        }
    }, [])

    const handleProductSelect = useCallback(
        (product) => {
            setSearchOpen(false)
            setSearchQuery('')
            router.push(`/products/${product.id}`)
        },
        [router]
    )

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
        console.log('User logged in:', userData)
    }

    const handleUserIconClick = () => {
        if (isAuthenticated) {
            return
        } else {
            setIsLoginOpen(true)
        }
    }

    // Get user initials for avatar
    const getUserInitials = () => {
        if (!user) return 'U'
        const firstName = user.firstName || user.name || ''
        const lastName = user.lastName || ''
        return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase() || 'U'
    }

    // Get user display name
    const getUserDisplayName = () => {
        if (!user) return 'Guest'
        return user.firstName || user.name || user.phoneNumber || 'User'
    }

    return (
        <header className="bg-white border-b border-gray-100 sticky top-0 z-50 shadow-sm">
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
                    <div className="hidden lg:flex flex-1 justify-center">
                        <Button
                            onClick={() => router.push('/skin-analysis')}
                            variant="outline"
                            className="bg-gradient-to-r from-primary/10 to-primary/5 hover:from-primary/20 hover:to-primary/10 border-primary/20 text-primary font-medium px-6 py-2 rounded-full transition-all duration-200">
                            Know Your Skin
                        </Button>
                    </div>

                    {/* Right Side - Search, Cart, User */}
                    <div className="flex items-center space-x-3">
                        {/* Search Button - Mobile */}
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setSearchOpen(true)}
                            className="lg:hidden p-2">
                            <Search className="h-5 w-5" />
                        </Button>

                        {/* Search Bar - Desktop */}
                        <div className="hidden lg:flex items-center">
                            <div className="relative">
                                <Button
                                    variant="outline"
                                    onClick={() => setSearchOpen(true)}
                                    className="w-80 justify-start text-muted-foreground bg-white border-gray-200 hover:bg-gray-50">
                                    <Search className="mr-2 h-4 w-4" />
                                    Search products...
                                    <CommandIcon className="ml-auto h-4 w-4" />
                                </Button>
                            </div>
                        </div>

                        {/* Cart Icon with Badge */}
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setCartOpen(true)}
                            className="relative p-2">
                            <ShoppingCart className="h-8 w-8" />
                            {totalItems > 0 && (
                                <Badge
                                    variant="destructive"
                                    className="absolute -top-1 -right-1 h-5 w-5 rounded-full p-0 flex items-center justify-center text-xs font-bold">
                                    {totalItems > 99 ? '99+' : totalItems}
                                </Badge>
                            )}
                        </Button>

                        {/* User Profile - Desktop */}
                        <div className="hidden lg:block">
                            {isAuthenticated ? (
                                <DropdownMenu>
                                    <DropdownMenuTrigger asChild>
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            className="p-2">
                                            <Avatar className="h-8 w-8">
                                                <AvatarImage
                                                    src={user?.avatar || user?.profileImage}
                                                    alt={getUserDisplayName()}
                                                />
                                                <AvatarFallback className="bg-primary/10 text-primary font-medium">
                                                    {getUserInitials()}
                                                </AvatarFallback>
                                            </Avatar>
                                        </Button>
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent
                                        align="end"
                                        className="w-56">
                                        <DropdownMenuLabel className="font-medium">{getUserDisplayName()}</DropdownMenuLabel>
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
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={handleUserIconClick}
                                    className="p-2"
                                    disabled={isLoading}>
                                    <User className="h-5 w-5" />
                                </Button>
                            )}
                        </div>

                        {/* Mobile Menu Button */}
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setIsMenuOpen(!isMenuOpen)}
                            className="lg:hidden p-2">
                            {isMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
                        </Button>
                    </div>
                </div>

                {/* Mobile Menu */}
                {isMenuOpen && (
                    <div className="lg:hidden border-t border-gray-100 py-4">
                        <div className="space-y-3">
                            {/* Mobile Search */}
                            <div className="relative">
                                <Button
                                    variant="outline"
                                    onClick={() => setSearchOpen(true)}
                                    className="w-full justify-start text-muted-foreground">
                                    <Search className="mr-2 h-4 w-4" />
                                    Search products...
                                </Button>
                            </div>

                            {/* Mobile Know Your Skin */}
                            <Button
                                onClick={() => {
                                    router.push('/skin-analysis')
                                    setIsMenuOpen(false)
                                }}
                                variant="outline"
                                className="w-full bg-gradient-to-r from-primary/10 to-primary/5 hover:from-primary/20 hover:to-primary/10 border-primary/20 text-primary font-medium">
                                Know Your Skin
                            </Button>

                            {/* Mobile User Actions */}
                            {isAuthenticated ? (
                                <div className="space-y-2">
                                    <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                                        <Avatar className="h-10 w-10">
                                            <AvatarImage
                                                src={user?.avatar || user?.profileImage}
                                                alt={getUserDisplayName()}
                                            />
                                            <AvatarFallback className="bg-primary/10 text-primary font-medium">{getUserInitials()}</AvatarFallback>
                                        </Avatar>
                                        <div>
                                            <p className="font-medium">{getUserDisplayName()}</p>
                                            <p className="text-sm text-gray-500">Welcome back!</p>
                                        </div>
                                    </div>
                                    <Button
                                        variant="ghost"
                                        onClick={() => {
                                            handleProfileAction('profile')
                                            setIsMenuOpen(false)
                                        }}
                                        className="w-full justify-start">
                                        <User className="mr-2 h-4 w-4" />
                                        Profile
                                    </Button>
                                    <Button
                                        variant="ghost"
                                        onClick={() => {
                                            handleProfileAction('orders')
                                            setIsMenuOpen(false)
                                        }}
                                        className="w-full justify-start">
                                        <Package className="mr-2 h-4 w-4" />
                                        My Orders
                                    </Button>
                                    <Button
                                        variant="ghost"
                                        onClick={() => {
                                            handleProfileAction('logout')
                                            setIsMenuOpen(false)
                                        }}
                                        className="w-full justify-start text-red-600"
                                        disabled={logoutMutation.isPending}>
                                        <LogOut className="mr-2 h-4 w-4" />
                                        {logoutMutation.isPending ? 'Logging out...' : 'Logout'}
                                    </Button>
                                </div>
                            ) : (
                                <Button
                                    onClick={() => {
                                        handleUserIconClick()
                                        setIsMenuOpen(false)
                                    }}
                                    variant="outline"
                                    className="w-full">
                                    <User className="mr-2 h-4 w-4" />
                                    Sign In
                                </Button>
                            )}
                        </div>
                    </div>
                )}
            </div>

            {/* Search Command Dialog */}
            <CommandDialog
                className="max-w-2xl"
                open={searchOpen}
                onOpenChange={setSearchOpen}>
                <CommandInput
                    placeholder="Search products..."
                    value={searchQuery}
                    onValueChange={handleSearch}
                />
                <CommandList>
                    <CommandEmpty>
                        {isLoadingProducts ? (
                            <div className="py-6 text-center text-sm">
                                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary mx-auto mb-2"></div>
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
                                    className="flex items-center space-x-3 p-3 cursor-pointer">
                                    <div className="relative w-12 h-12 rounded-lg overflow-hidden bg-gray-100">
                                        {product.image ? (
                                            <Image
                                                src={product.image}
                                                alt={product.name}
                                                fill
                                                className="object-cover"
                                            />
                                        ) : (
                                            <div className="w-full h-full bg-gray-200 flex items-center justify-center">
                                                <Package className="h-6 w-6 text-gray-400" />
                                            </div>
                                        )}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <p className="text-sm font-medium truncate">{product.name}</p>
                                        <p className="text-xs text-gray-500 truncate">{product.category}</p>
                                        <div className="flex items-center space-x-2 mt-1">
                                            <span className="text-sm font-semibold text-primary">₹{product.price}</span>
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

            {/* Cart Sidebar */}
            <CartSidebar
                isOpen={isCartOpen}
                onClose={() => setCartOpen(false)}
            />

            {/* Login Modal */}
            <LoginModal
                isOpen={isLoginOpen}
                onClose={() => setIsLoginOpen(false)}
                onLogin={handleLogin}
            />
        </header>
    )
}

export default Header

