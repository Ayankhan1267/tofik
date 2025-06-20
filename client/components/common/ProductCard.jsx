'use client'

import { Button } from '@/components/ui/button'
import useCartStore from '@/store/cartStore'

import { useState } from 'react'
import { Heart, Star, ShoppingCart } from 'lucide-react'
import { cn } from '@/lib/utils'
import { toast } from 'sonner'
import { Badge } from '../ui/badge'
import Link from 'next/link'

export const ProductCard = ({ product }) => {
    const addToCart = useCartStore((state) => state.addToCart)
    const [favorites, setFavorites] = useState(new Set())
    const [selectedSize, setSelectedSize] = useState(product.defaultSize)

    const toggleFavorite = (productId) => {
        setFavorites((prev) => {
            const newFavorites = new Set(prev)
            if (newFavorites.has(productId)) {
                newFavorites.delete(productId)
                toast.success('Removed from favorites')
            } else {
                newFavorites.add(productId)
                toast.success('Added to favorites')
            }
            return newFavorites
        })
    }

    const handleAddToCart = () => {
        addToCart({
            id: product.id,
            name: product.name,
            price: product.price,
            image: product.image,
            selectedSize
        })

        toast.success(`Added ${product.name} (${selectedSize}) to cart!`, {
            description: `₹${product.price} • Size: ${selectedSize}`
        })
    }

    return (
        <div className="cursor-pointer group bg-white rounded-md shadow-sm hover:shadow-2xl transition-all duration-300 overflow-hidden border border-gray-100 hover:border-teal-200 hover:-translate-y-1">
            <div className="relative">
                <div className="aspect-square bg-gradient-to-br from-gray-50 to-gray-100 p-6">
                    <div className="w-full h-full bg-gray-200 rounded-xl flex items-center justify-center">
                        <span className="text-gray-400 text-sm">Product Image</span>
                    </div>
                </div>

                {product.bestseller ? (
                    <Badge className="absolute top-3 left-3  ">BESTSELLER</Badge>
                ) : product.new ? (
                    <Badge className="absolute top-3 left-3  ">NEW</Badge>
                ) : null}

                <button
                    onClick={() => toggleFavorite(product.id)}
                    className="absolute top-3 right-3 w-9 h-9 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center shadow-md hover:shadow-lg transition-all duration-200 hover:scale-110">
                    <Heart
                        className={cn(
                            'w-4 h-4 transition-colors duration-200',
                            favorites.has(product.id) ? 'fill-red-500 text-red-500' : 'text-gray-400 hover:text-red-500'
                        )}
                    />
                </button>

                <button className="absolute inset-0 bg-black/0 hover:bg-black/5 transition-all duration-300 opacity-0 group-hover:opacity-100 flex items-center justify-center">
                    <div className="bg-white/90 backdrop-blur-sm rounded-full p-3 shadow-lg transform translate-y-4 group-hover:translate-y-0 transition-transform duration-300">
                        <svg
                            className="w-5 h-5 text-gray-600"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24">
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                            />
                        </svg>
                    </div>
                </button>
            </div>

            <div className="p-3">
                <div className="space-y-4">
                    <Link
                        href={`/products/${product.id}`}
                        className="font-semibold text-gray-900 text-lg leading-tight group-hover:text-primary transition-colors duration-200 line-clamp-2">
                        {product.name}
                    </Link>

                    <div>
                        <p className="text-gray-600 text-sm font-medium mb-2">Skin Type : {product.category}</p>

                        <div className="flex items-center gap-2 mb-4">
                            <div className="flex items-center">
                                <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                                <span className="text-sm font-medium text-gray-700 ml-1">{product.rating}</span>
                            </div>
                            <span className="text-sm text-gray-500">({product.reviewCount})</span>
                        </div>
                    </div>

                    <div className="space-y-2">
                        <div className="flex gap-2">
                            {product.sizes.map((size) => (
                                <Button
                                    key={size}
                                    onClick={() => setSelectedSize(size)}
                                    variant="outline"
                                    size="sm"
                                    className={cn(
                                        'h-8 px-3 text-xs border-2 transition-all duration-200 z-100',
                                        selectedSize === size
                                            ? 'bg-primary text-white border-primary shadow-md'
                                            : 'bg-white text-gray-700 border-gray-200 hover:border-primary'
                                    )}>
                                    {size}
                                </Button>
                            ))}
                        </div>
                    </div>

                    <div className="flex items-center gap-2 mb-4">
                        <span className="text-xl font-bold text-gray-900">₹ {product.price}</span>
                        {product.originalPrice && (
                            <>
                                <span className="text-sm text-gray-500 line-through">₹ {product.originalPrice}</span>
                                <span className="text-xs bg-teal-100 text-teal-700 px-2 py-1 rounded-full font-medium">{product.discount}</span>
                            </>
                        )}
                    </div>

                    <Button
                        onClick={handleAddToCart}
                        className="w-full h-12 flex items-center justify-center gap-2">
                        <ShoppingCart className="w-5 h-5" />
                        <span className="font-semibold">ADD TO CART</span>
                    </Button>
                </div>
            </div>
        </div>
    )
}
