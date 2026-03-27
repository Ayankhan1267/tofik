'use client'

import { Heart, ShoppingBag, Trash2 } from 'lucide-react'
import Link from 'next/link'
import useWishlistStore from '@/store/wishlistStore'
import { ProductCard } from '@/components/common/ProductCard'

export default function WishlistPage() {
    const items = useWishlistStore((state) => state.items)
    const clearWishlist = useWishlistStore((state) => state.clearWishlist)

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-2">
                    <Heart className="w-5 h-5 fill-red-500 text-red-500" />
                    <h1 className="text-xl font-bold text-gray-900">My Wishlist</h1>
                    {items.length > 0 && (
                        <span className="text-sm text-gray-400 font-normal">({items.length} {items.length === 1 ? 'item' : 'items'})</span>
                    )}
                </div>
                {items.length > 0 && (
                    <button
                        onClick={clearWishlist}
                        className="flex items-center gap-1.5 text-xs text-red-400 hover:text-red-600 transition-colors"
                    >
                        <Trash2 className="w-3.5 h-3.5" />
                        Clear all
                    </button>
                )}
            </div>

            {items.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-24 text-center">
                    <div className="w-20 h-20 bg-red-50 rounded-full flex items-center justify-center mb-4">
                        <Heart className="w-9 h-9 text-red-300" />
                    </div>
                    <h2 className="text-lg font-semibold text-gray-800 mb-1">Your wishlist is empty</h2>
                    <p className="text-sm text-gray-400 mb-6 max-w-xs">
                        Save your favourite products here and come back to them anytime.
                    </p>
                    <Link
                        href="/products"
                        className="inline-flex items-center gap-2 bg-[#0197a6] text-white font-semibold px-6 py-3 rounded-full text-sm hover:bg-[#017d89] transition-all"
                    >
                        <ShoppingBag className="w-4 h-4" />
                        Explore Products
                    </Link>
                </div>
            ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 sm:gap-4">
                    {items.map((product) => (
                        <ProductCard key={product.id || product._id} product={product} />
                    ))}
                </div>
            )}
        </div>
    )
}
