'use client'

import { Button } from '@/components/ui/button'
import useCartStore from '@/store/cartStore'

import { useState, useEffect } from 'react'
import { Heart, Star, ShoppingCart } from 'lucide-react'
import { cn } from '@/lib/utils'
import { toast } from 'sonner'
import { Badge } from '../ui/badge'
import Link from 'next/link'
import Image from 'next/image'

export const ProductCard = ({ product }) => {
    const addToCart = useCartStore((state) => state.addToCart)
    const [favorites, setFavorites] = useState(new Set())
    const [selectedVariant, setSelectedVariant] = useState(null)

    // Initialize selected variant with default variant
    useEffect(() => {
        if (product.variants && product.variants.length > 0) {
            const defaultVariant = product.variants.find((v) => v.isDefault) || product.variants[0]
            setSelectedVariant(defaultVariant)
        }
    }, [product.variants])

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

    const handleVariantChange = (variant) => {
        setSelectedVariant(variant)
    }

    const handleAddToCart = () => {
        if (!selectedVariant) {
            toast.error('Please select a variant')
            return
        }

        addToCart({
            id: product.id || product._id,
            name: product.name,
            price: selectedVariant.price,
            image: product.images?.[0]?.url || product.image,
            variantId: selectedVariant.id || selectedVariant._id,
            selectedSize: selectedVariant.size
        })

        toast.success(`Added ${product.name} (${selectedVariant.size}) to cart!`, {
            description: `₹${selectedVariant.price.discounted || selectedVariant.price.original} • Size: ${selectedVariant.size}`
        })
    }

    if (!selectedVariant) {
        return null
    }

    // Get primary image or first image
    const primaryImage = product.images?.find((img) => img.isPrimary) || product.images?.[0] || { url: product.image }

    // Get current price and discount - handle both old and new price structures
    let currentPrice, originalPrice
    if (typeof selectedVariant.price === 'object' && selectedVariant.price !== null) {
        // New price structure: { original: number, discounted: number }
        currentPrice = selectedVariant.price.discounted || selectedVariant.price.original
        originalPrice = selectedVariant.price.original
    } else {
        // Old price structure: direct number
        currentPrice = selectedVariant.price
        originalPrice = selectedVariant.originalPrice || selectedVariant.price
    }

    const discountPercentage =
        originalPrice && currentPrice !== originalPrice ? Math.round(((originalPrice - currentPrice) / originalPrice) * 100) : null

    return (
        <div className="cursor-pointer group bg-white rounded-2xl shadow-sm hover:shadow-md transition-all duration-300 overflow-hidden border border-gray-100/80 hover:border-primary/30 hover:-translate-y-1 mb-4">
            <div className="relative">
                <Link
                    href={`/products/${product.id || product._id}`}
                    className="block aspect-square w-full overflow-hidden bg-gray-50">
                    <Image
                        src={primaryImage.url}
                        alt={primaryImage.alt || product.name}
                        fill
                        sizes="(max-width: 640px) 80vw, (max-width: 1024px) 40vw, 25vw"
                        className="object-contain transition-transform duration-300 group-hover:scale-105"
                        unoptimized
                    />
                </Link>

                {product.badges?.includes('bestseller') && <Badge className="absolute top-3 left-3 ">BESTSELLER</Badge>}

                <button
                    onClick={() => toggleFavorite(product.id || product._id)}
                    className="absolute top-3 right-3 w-9 h-9 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center shadow-md hover:shadow-lg transition-all duration-200 hover:scale-110">
                    <Heart
                        className={cn(
                            'w-4 h-4 transition-colors duration-200',
                            favorites.has(product.id || product._id) ? 'fill-red-500 text-red-500' : 'text-gray-400 hover:text-red-500'
                        )}
                    />
                </button>

                <Link
                    href={`/products/${product.id || product._id}`}
                    className="absolute inset-0 bg-black/0 hover:bg-black/5 transition-all duration-300 opacity-0 group-hover:opacity-100 flex items-center justify-center">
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
                </Link>
            </div>

            <div className="p-4">
                <div className="space-y-4">
                    <Link
                        href={`/products/${product.id || product._id}`}
                        className="font-semibold text-gray-900 text-base leading-tight group-hover:text-primary transition-colors duration-200 line-clamp-2 mb-2">
                        {product.name}

                        <div>
                            <p className="text-gray-500 text-xs font-medium mb-2">{product.category}</p>

                            {/* Short Description - Single line */}
                            {product.description?.short && <p className="text-gray-600 text-sm mb-3 truncate">{product.description.short}</p>}

                            <div className="flex items-center gap-2 mb-3">
                                <div className="flex items-center">
                                    <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                                    <span className="text-sm font-medium text-gray-700 ml-1">{product.rating || '4.5'}</span>
                                </div>
                                <span className="text-xs text-gray-500">({product.reviewCount || '0'} reviews)</span>
                            </div>

                            {/* Skin Concerns */}
                            {product.skinConcerns && product.skinConcerns.length > 0 && (
                                <div className="mb-3">
                                    <div className="flex flex-wrap gap-1">
                                        {product.skinConcerns.slice(0, 3).map((concern, index) => (
                                            <span
                                                key={index}
                                                className="text-xs bg-teal-50 text-teal-700 px-2 py-0.5 rounded-full font-medium">
                                                {concern}
                                            </span>
                                        ))}
                                        {product.skinConcerns.length > 3 && (
                                            <span className="text-xs text-gray-500 font-medium">+{product.skinConcerns.length - 3} more</span>
                                        )}
                                    </div>
                                </div>
                            )}
                        </div>
                    </Link>
                    <div className="flex gap-2">
                        {product.variants.map((variant) => {
                            const variantId = variant.id || variant._id
                            const selectedVariantId = selectedVariant.id || selectedVariant._id
                            const isSelected = variantId === selectedVariantId

                            return (
                                <Button
                                    key={variantId}
                                    onClick={() => handleVariantChange(variant)}
                                    variant="outline"
                                    size="sm"
                                    className={cn(
                                        'h-8 px-3 text-xs border transition-all duration-200 z-10',
                                        isSelected
                                            ? 'bg-primary text-white border-primary shadow-sm'
                                            : 'bg-white text-gray-600 border-gray-200 hover:border-primary/50 hover:bg-gray-50'
                                    )}>
                                    {variant.size}
                                </Button>
                            )
                        })}
                    </div>

                    <div className="flex items-baseline justify-between">
                        <div className="flex items-baseline gap-2">
                            <span className="text-xl font-bold text-gray-900">₹{currentPrice}</span>
                            {originalPrice && currentPrice !== originalPrice && (
                                <span className="text-sm text-gray-400 line-through">₹{originalPrice}</span>
                            )}
                        </div>
                        {discountPercentage && (
                            <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full font-medium">
                                {discountPercentage}% OFF
                            </span>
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

