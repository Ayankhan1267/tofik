'use client'

import useCartStore from '@/store/cartStore'
import useWishlistStore from '@/store/wishlistStore'
import { useState, useEffect } from 'react'
import { Heart, Star, ShoppingCart, BadgeCheck } from 'lucide-react'
import { cn } from '@/lib/utils'
import { toast } from 'sonner'
import { Badge } from '../ui/badge'
import Link from 'next/link'
import Image from 'next/image'
import { useProductReviews } from '@/hooks/useReviews'

export const ProductCard = ({ product }) => {
    const addToCart = useCartStore((state) => state.addToCart)
    const toggleWishlist = useWishlistStore((state) => state.toggleWishlist)
    const isInWishlist = useWishlistStore((state) => state.isInWishlist)
    const productId = product.id || product._id
    const isFav = isInWishlist(productId)
    const [selectedVariant, setSelectedVariant] = useState(null)

    const { data: reviewData } = useProductReviews(productId, { limit: 1 })
    const rating = reviewData?.data?.averageRating || null
    const reviewCount = reviewData?.data?.pagination?.total || 0

    useEffect(() => {
        if (product.variants?.length > 0) {
            setSelectedVariant(product.variants.find((v) => v.isDefault) || product.variants[0])
        }
    }, [product.variants])

    const handleAddToCart = (e) => {
        e.preventDefault()
        if (!selectedVariant) { toast.error('Select a size'); return }
        addToCart({
            id: product.id || product._id,
            name: product.name,
            price: selectedVariant.price,
            image: product.images?.[0]?.url || product.image,
            variantId: selectedVariant.id || selectedVariant._id,
            selectedSize: selectedVariant.size
        })
        toast.success('Added to cart!')
    }

    if (!selectedVariant) return null

    const primaryImage = product.images?.find((img) => img.isPrimary) || product.images?.[0] || { url: product.image }

    let currentPrice, originalPrice
    if (typeof selectedVariant.price === 'object' && selectedVariant.price !== null) {
        currentPrice = selectedVariant.price.discounted || selectedVariant.price.original
        originalPrice = selectedVariant.price.original
    } else {
        currentPrice = selectedVariant.price
        originalPrice = selectedVariant.originalPrice || selectedVariant.price
    }

    const discount = originalPrice && currentPrice < originalPrice
        ? Math.round(((originalPrice - currentPrice) / originalPrice) * 100)
        : null

    const badgeType = product.badges?.[0]
    const productUrl = `/products/${product?.slug}/${product.id || product._id}`

    const badgeLabel = {
        'bestseller': 'BESTSELLER',
        'new-arrival': 'NEW',
        'limited-edition': 'LIMITED',
        'editor-choice': "EDITOR'S",
        'customer-favorite': 'FAVORITE',
        'trending': 'TRENDING',
    }[badgeType] || (badgeType ? badgeType.toUpperCase() : null)

    const badgeVariant = {
        'bestseller': 'bestseller',
        'new-arrival': 'new',
        'limited-edition': 'limited',
        'editor-choice': 'choice',
        'customer-favorite': 'favorite',
        'trending': 'trending',
    }[badgeType] || 'default'

    return (
        <div className="group bg-white rounded-2xl overflow-hidden border border-[#0197a6]/15 hover:border-[#0197a6]/40 hover:shadow-xl hover:shadow-teal-50 transition-all duration-300 hover:-translate-y-1 flex flex-col">

            {/* ── Image ── */}
            <div className="relative overflow-hidden bg-gray-50" style={{ aspectRatio: '4/5' }}>
                <Link href={productUrl} className="block w-full h-full">
                    <Image
                        src={primaryImage.url}
                        alt={primaryImage.alt || product.name}
                        fill
                        sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 22vw"
                        className="object-contain transition-transform duration-500 group-hover:scale-105"
                        unoptimized
                    />
                </Link>

                {/* Top-left badge */}
                {badgeLabel && (
                    <div className="absolute top-2 left-2 z-10">
                        <Badge variant={badgeVariant}>{badgeLabel}</Badge>
                    </div>
                )}


                {/* Wishlist */}
                <button
                    onClick={(e) => {
                        e.preventDefault()
                        const added = toggleWishlist({
                            id: productId,
                            name: product.name,
                            image: product.images?.[0]?.url || product.image,
                            images: product.images,
                            slug: product.slug,
                            variants: product.variants,
                            skinConcerns: product.skinConcerns,
                            description: product.description,
                            badges: product.badges,
                            category: product.category,
                        })
                        toast(added ? '❤️ Added to wishlist' : 'Removed from wishlist')
                    }}
                    className="absolute top-2 right-2 z-10 w-7 h-7 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center shadow-sm hover:shadow-md transition-all duration-200 hover:scale-110">
                    <Heart className={cn('w-3.5 h-3.5', isFav ? 'fill-red-500 text-red-500' : 'text-gray-300')} />
                </button>
            </div>

            {/* ── Discount Tag — price-tag shape below image ── */}
            {discount && (
                <div className="px-3 pt-2">
                    <div className="inline-flex items-center">
                        {/* dot — the hole of the tag */}
                        <div className="w-3.5 h-3.5 rounded-full bg-emerald-500 border-2 border-white ring-1 ring-emerald-400 shrink-0 z-10 shadow-sm" />
                        {/* tag body with pointed left notch */}
                        <div
                            className="bg-emerald-500 text-white font-bold leading-none shadow-sm"
                            style={{
                                fontSize: 11,
                                padding: '4px 10px 4px 6px',
                                marginLeft: -2,
                                clipPath: 'polygon(8px 0%, 100% 0%, 100% 100%, 8px 100%, 0% 50%)',
                            }}>
                            {discount}% Off
                        </div>
                    </div>
                </div>
            )}

            {/* ── Content ── */}
            <div className="p-3 flex flex-col gap-2 flex-1">

                {/* Name + category */}
                <Link href={productUrl}>
                    <h3 className="font-semibold text-gray-900 text-sm leading-snug group-hover:text-[#0197a6] transition-colors line-clamp-2">
                        {product.name}
                    </h3>
                    {product.category && (
                        <p className="text-[11px] text-gray-500 font-medium capitalize mt-0.5">{product.category}</p>
                    )}
                </Link>

                {/* Short description */}
                {product.description?.short && (
                    <p className="text-[11px] text-gray-600 leading-relaxed line-clamp-2">
                        {product.description.short}
                    </p>
                )}

                {/* Rating — only show when there are real reviews */}
                {reviewCount > 0 && rating && (
                    <div className="flex items-center gap-1.5">
                        <div className="flex items-center gap-1 bg-amber-50 border border-amber-200 rounded-full px-2 py-0.5">
                            <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                            <span className="text-[11px] font-bold text-amber-700">{rating}</span>
                        </div>
                        <span className="text-[10px] text-gray-500">{reviewCount} reviews</span>
                        <BadgeCheck className="w-3.5 h-3.5 text-white fill-emerald-500" />
                    </div>
                )}

                {/* Skin concerns */}
                {product.skinConcerns?.length > 0 && (
                    <div className="flex flex-wrap gap-1">
                        {product.skinConcerns.slice(0, 2).map((c, i) => (
                            <span key={i} className="text-[10px] bg-teal-50 text-teal-600 border border-teal-100 px-1.5 py-0.5 rounded-full font-medium">
                                {c}
                            </span>
                        ))}
                    </div>
                )}

                {/* Size variants */}
                {product.variants?.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                        {product.variants.slice(0, 3).map((variant) => {
                            const vid = variant.id || variant._id
                            const sid = selectedVariant?.id || selectedVariant?._id
                            return (
                                <button
                                    key={vid}
                                    onClick={(e) => { e.preventDefault(); setSelectedVariant(variant) }}
                                    className={cn(
                                        'h-6 px-2 text-[10px] font-semibold border rounded-md transition-all',
                                        vid === sid
                                            ? 'bg-[#0197a6] text-white border-[#0197a6]'
                                            : 'bg-white text-gray-500 border-gray-200 hover:border-[#0197a6]/50'
                                    )}>
                                    {variant.size}
                                </button>
                            )
                        })}
                        {product.variants.length > 3 && (
                            <span className="text-[10px] text-gray-400 self-center">+{product.variants.length - 3} more</span>
                        )}
                    </div>
                )}

                {/* Price + Add to Cart */}
                <div className="flex items-center justify-between mt-auto pt-1 border-t border-gray-50">
                    <div className="flex items-baseline gap-1.5">
                        <span className="text-base font-bold text-gray-900">₹{currentPrice}</span>
                        {originalPrice && currentPrice < originalPrice && (
                            <span className="text-xs text-gray-400 line-through">₹{originalPrice}</span>
                        )}
                    </div>
                    <button
                        onClick={handleAddToCart}
                        className="flex items-center gap-1.5 bg-[#0197a6] hover:bg-[#017d89] active:scale-95 text-white text-xs font-semibold px-3 py-1.5 rounded-full transition-all shadow-sm shadow-teal-200/50">
                        <ShoppingCart className="w-3 h-3" />
                        Add
                    </button>
                </div>
            </div>
        </div>
    )
}
