'use client'

import { useState } from 'react'
import { useParams } from 'next/navigation'
import { Star, Heart, ShoppingCart, Crown, Check, Loader2 } from 'lucide-react'
import { Breadcrumb, BreadcrumbList, BreadcrumbItem, BreadcrumbLink, BreadcrumbSeparator, BreadcrumbPage } from '@/components/ui/breadcrumb'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { ProductImageCarousel } from '@/components/product/ProductImageCarousel'
import { cn } from '@/lib/utils'
import useCartStore from '@/store/cartStore'
import { toast } from 'sonner'
import FAQs from '@/components/product/FAQs'
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from '@/components/ui/accordion'
import HowToUse from '@/components/product/HowToUse'
import FrequentlyBoughtTogether from '@/components/product/FrequentlyBoughtTogether'
import { Separator } from '@/components/ui/separator'
import { useProduct } from '@/hooks/useProducts'
import { Skeleton } from '@/components/ui/skeleton'

function ProductDetails() {
    const { id } = useParams()
    const addToCart = useCartStore((state) => state.addToCart)
    const buyNow = useCartStore((state) => state.buyNow)

    // Fetch product data
    const { data: apiResponse, isLoading, error } = useProduct(id)
    const product = apiResponse?.data

    const [selectedVariantId, setSelectedVariantId] = useState(null)
    const [purchaseOption, setPurchaseOption] = useState('subscribe')
    const [isFavorite, setIsFavorite] = useState(false)
    const [quantity, setQuantity] = useState(1)

    // Set default variant when product data loads
    const defaultVariant = product?.variants?.find((v) => v.isDefault) || product?.variants?.[0]
    const selectedVariant = selectedVariantId ? product?.variants?.find((v) => v._id === selectedVariantId) : defaultVariant

    // Transform API data for UI
    const transformedProduct = product
        ? {
              id: product._id || product.id,
              name: product.name,
              slug: product.slug,
              category: product.category,
              subcategory: product.subcategory,
              skinType: Array.isArray(product.skinType) ? product.skinType.join(', ') : product.skinType,
              rating: 4.8, // Default as not in API
              reviewCount: 179, // Default as not in API
              price: selectedVariant?.price?.discounted || product.currentPrice,
              originalPrice: selectedVariant?.price?.original || product.basePrice,
              discount: product.discountPercentage ? `${product.discountPercentage}% OFF` : null,
              description: product.description?.long || product.description?.short,
              shortDescription: product.description?.short,
              promise: product.keyBenefits?.[0] || 'Premium skincare solution',
              variants: product.variants || [],
              images: product.images?.sort((a, b) => a.order - b.order)?.map((img) => img.url) || [],
              bestseller: product.badges?.includes('bestseller'),
              newArrival: product.badges?.includes('new-arrival'),
              keyBenefits: product.keyBenefits || [],
              skinConcerns: product.skinConcerns || [],
              ingredients: product.ingredients || [],
              keyIngredients: product.keyIngredients || [],
              howToUse: product.howToUse || [],
              faqs: product.faqs || [],
              attributes: product.attributes || {},
              subscription: product.subscription || { available: false, discount: 10 },
              shipping: product.shipping || { freeShippingThreshold: 400 },
              socialProof: {
                  soldRecently: '19.2k', // Default
                  viewsThisWeek: '5k+' // Default
              }
          }
        : null

    const handleAddToCart = () => {
        if (!transformedProduct || !selectedVariant) return

        const finalPrice =
            purchaseOption === 'subscribe' && transformedProduct.subscription.available
                ? transformedProduct.price * (1 - transformedProduct.subscription.discount / 100)
                : transformedProduct.price

        addToCart({
            id: transformedProduct.id,
            name: transformedProduct.name,
            price: Math.round(finalPrice),
            image: transformedProduct.images[0],
            selectedSize: selectedVariant.size,
            variantId: selectedVariant._id, // Add actual variant ID
            quantity
        })

        toast.success(`Added ${transformedProduct.name} to cart!`, {
            description: `₹${Math.round(finalPrice)} • Size: ${selectedVariant.size} • Qty: ${quantity}`
        })
    }

    const handleBuyNow = () => {
        if (!transformedProduct || !selectedVariant) return

        const finalPrice =
            purchaseOption === 'subscribe' && transformedProduct.subscription.available
                ? transformedProduct.price * (1 - transformedProduct.subscription.discount / 100)
                : transformedProduct.price

        buyNow({
            id: transformedProduct.id,
            name: transformedProduct.name,
            price: Math.round(finalPrice),
            image: transformedProduct.images[0],
            selectedSize: selectedVariant.size,
            variantId: selectedVariant._id, // Add actual variant ID
            quantity
        })

        toast.success(`Added ${transformedProduct.name} to cart for quick purchase!`, {
            description: `₹${Math.round(finalPrice)} • Size: ${selectedVariant.size} • Qty: ${quantity}`
        })
    }

    const toggleFavorite = () => {
        setIsFavorite(!isFavorite)
        toast.success(isFavorite ? 'Removed from favorites' : 'Added to favorites')
    }

    // Loading state
    if (isLoading) {
        return (
            <div className="min-h-screen bg-white">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
                    <Skeleton className="h-6 w-64 mb-8" />

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-12 mb-12 lg:mb-16">
                        <Skeleton className="aspect-square w-full rounded-lg" />

                        <div className="space-y-4 lg:space-y-6">
                            <div>
                                <Skeleton className="h-8 w-3/4 mb-2" />
                                <Skeleton className="h-4 w-1/2" />
                            </div>
                            <Skeleton className="h-6 w-1/3" />
                            <Skeleton className="h-4 w-1/4" />
                            <Skeleton className="h-10 w-1/3" />
                            <Skeleton className="h-20 w-full" />
                            <div className="flex gap-3">
                                <Skeleton className="h-10 w-20" />
                                <Skeleton className="h-10 w-20" />
                                <Skeleton className="h-10 w-20" />
                            </div>
                            <Skeleton className="h-24 w-full" />
                            <div className="flex gap-4">
                                <Skeleton className="h-12 flex-1" />
                                <Skeleton className="h-12 flex-1" />
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        )
    }

    // Error state
    if (error) {
        return (
            <div className="min-h-screen bg-white flex items-center justify-center">
                <div className="text-center">
                    <h2 className="text-2xl font-bold text-gray-900 mb-2">Product Not Found</h2>
                    <p className="text-gray-600">The product you're looking for doesn't exist or has been removed.</p>
                    <Button
                        onClick={() => window.history.back()}
                        className="mt-4">
                        Go Back
                    </Button>
                </div>
            </div>
        )
    }

    if (!transformedProduct) return null

    const subscriptionPrice = transformedProduct.subscription.available
        ? Math.round(transformedProduct.price * (1 - transformedProduct.subscription.discount / 100))
        : transformedProduct.price

    return (
        <div className="min-h-screen bg-white">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
                <Breadcrumb className="mb-8">
                    <BreadcrumbList>
                        <BreadcrumbItem>
                            <BreadcrumbLink
                                href="/"
                                className="text-gray-600 hover:text-gray-900">
                                HOME
                            </BreadcrumbLink>
                        </BreadcrumbItem>
                        <BreadcrumbSeparator />
                        <BreadcrumbItem>
                            <BreadcrumbLink
                                href="/products"
                                className="text-gray-600 hover:text-gray-900">
                                SHOP
                            </BreadcrumbLink>
                        </BreadcrumbItem>
                        <BreadcrumbSeparator />
                        <BreadcrumbItem>
                            <BreadcrumbPage className="text-gray-900 font-medium uppercase">{transformedProduct.category}</BreadcrumbPage>
                        </BreadcrumbItem>
                    </BreadcrumbList>
                </Breadcrumb>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-12 mb-12 lg:mb-16">
                    <div className="relative">
                        <ProductImageCarousel images={transformedProduct.images} />
                        <div className="absolute top-4 right-4 lg:right-6 flex flex-col gap-2">
                            {transformedProduct.bestseller ? (
                                <Badge className="bg-red-500 text-white px-2 py-1 lg:px-3 text-xs font-semibold">BESTSELLER</Badge>
                            ) : transformedProduct.newArrival ? (
                                <Badge className="bg-green-500 text-white px-2 py-1 lg:px-3 text-xs font-semibold">NEW ARRIVAL</Badge>
                            ) : null}
                        </div>
                    </div>

                    <div className="space-y-4 lg:space-y-6">
                        <div>
                            <h1 className="text-2xl lg:text-3xl font-bold text-gray-900 mb-2">{transformedProduct.name}</h1>
                            <p className="text-sm lg:text-base text-gray-600">
                                <span className="text-red-500">Skin Type:</span> {transformedProduct.skinType}
                            </p>
                            {transformedProduct.subcategory && (
                                <p className="text-sm text-gray-500">
                                    Category: {transformedProduct.category} • {transformedProduct.subcategory}
                                </p>
                            )}
                        </div>

                        <div className="flex items-center gap-2">
                            <div className="flex">
                                {[...Array(5)].map((_, i) => (
                                    <Star
                                        key={i}
                                        className={cn(
                                            'w-4 h-4 lg:w-5 lg:h-5',
                                            i < Math.floor(transformedProduct.rating) ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'
                                        )}
                                    />
                                ))}
                            </div>
                            <span className="font-medium text-gray-900 text-sm lg:text-base">{transformedProduct.rating}</span>
                            <span className="text-blue-600 underline cursor-pointer text-sm lg:text-base">
                                {transformedProduct.reviewCount} reviews
                            </span>
                        </div>

                        <p className="text-gray-900 font-medium text-sm lg:text-base">{transformedProduct.promise}</p>

                        <div className="flex items-center gap-2 lg:gap-3">
                            <span className="text-2xl lg:text-4xl font-bold text-gray-900">₹{transformedProduct.price}</span>
                            {transformedProduct.originalPrice > transformedProduct.price && (
                                <span className="text-lg text-gray-500 line-through">₹{transformedProduct.originalPrice}</span>
                            )}
                            {transformedProduct.discount && (
                                <Badge className="bg-cyan-100 text-cyan-700 px-2 py-1 text-xs lg:text-sm">{transformedProduct.discount}</Badge>
                            )}
                        </div>

                        {transformedProduct.shortDescription && (
                            <p className="text-gray-700 leading-relaxed text-sm lg:text-base">{transformedProduct.shortDescription}</p>
                        )}

                        {/* Key Benefits */}
                        {transformedProduct.keyBenefits.length > 0 && (
                            <div className="space-y-2">
                                <h3 className="font-semibold text-gray-900">Key Benefits:</h3>
                                <ul className="list-disc list-inside space-y-1 text-sm text-gray-700">
                                    {transformedProduct.keyBenefits.map((benefit, index) => (
                                        <li key={index}>{benefit}</li>
                                    ))}
                                </ul>
                            </div>
                        )}

                        {/* Skin Concerns */}
                        {transformedProduct.skinConcerns.length > 0 && (
                            <div className="space-y-2">
                                <h3 className="font-semibold text-gray-900">Addresses:</h3>
                                <div className="flex flex-wrap gap-2">
                                    {transformedProduct.skinConcerns.map((concern, index) => (
                                        <Badge
                                            key={index}
                                            variant="outline"
                                            className="text-xs">
                                            {concern}
                                        </Badge>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Size Selection */}
                        {transformedProduct.variants.length > 0 && (
                            <div className="space-y-4">
                                <h3 className="font-semibold text-gray-900 text-lg">Choose Size:</h3>
                                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                                    {transformedProduct.variants.map((variant) => (
                                        <div
                                            key={variant._id}
                                            onClick={() => setSelectedVariantId(variant._id)}
                                            className={cn(
                                                'relative p-4 border-2 rounded-xl cursor-pointer transition-all duration-200',
                                                'hover:shadow-md hover:scale-[1.02]',
                                                selectedVariant?._id === variant._id
                                                    ? 'border-primary bg-primary/5 shadow-lg'
                                                    : 'border-gray-200 bg-white hover:border-gray-300'
                                            )}>
                                            {/* Selection indicator */}
                                            {selectedVariant?._id === variant._id && (
                                                <div className="absolute top-2 right-2 w-5 h-5 bg-primary rounded-full flex items-center justify-center">
                                                    <Check className="w-3 h-3 text-white" />
                                                </div>
                                            )}

                                            {/* Size */}
                                            <div className="font-semibold text-gray-900 text-lg mb-1">{variant.size}</div>

                                            {/* Price */}
                                            <div className="flex items-center gap-2 mb-2">
                                                <span className="text-xl font-bold text-primary">₹{variant.price.discounted}</span>
                                                {variant.price.original > variant.price.discounted && (
                                                    <span className="text-sm text-gray-500 line-through">₹{variant.price.original}</span>
                                                )}
                                            </div>

                                            {/* Stock status */}
                                            <div className="flex items-center gap-1">
                                                <div
                                                    className={cn(
                                                        'w-2 h-2 rounded-full',
                                                        variant.stock > 10 ? 'bg-green-500' : variant.stock > 0 ? 'bg-yellow-500' : 'bg-red-500'
                                                    )}
                                                />
                                                <span
                                                    className={cn(
                                                        'text-xs font-medium',
                                                        variant.stock > 10 ? 'text-green-600' : variant.stock > 0 ? 'text-yellow-600' : 'text-red-600'
                                                    )}>
                                                    {variant.stock > 10
                                                        ? 'In Stock'
                                                        : variant.stock > 0
                                                          ? `Only ${variant.stock} left`
                                                          : 'Out of Stock'}
                                                </span>
                                            </div>

                                            {/* SKU */}
                                            {variant.sku && <div className="text-xs text-gray-400 mt-1">SKU: {variant.sku}</div>}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Purchase Options */}
                        <div className="space-y-3 lg:space-y-4 bg-gray-50 p-3 lg:p-4 rounded-lg">
                            {transformedProduct.subscription.available && (
                                <label className="flex items-start lg:items-center justify-between cursor-pointer">
                                    <div className="flex items-start lg:items-center gap-2 lg:gap-3 flex-1">
                                        <input
                                            type="radio"
                                            name="purchase-option"
                                            value="subscribe"
                                            checked={purchaseOption === 'subscribe'}
                                            onChange={(e) => setPurchaseOption(e.target.value)}
                                            className="w-4 h-4 text-primary mt-0.5 lg:mt-0"
                                        />
                                        <div className="flex-1">
                                            <div className="flex items-center gap-1 lg:gap-2">
                                                <span className="font-medium text-gray-900 text-sm lg:text-base">
                                                    Subscribe & save {transformedProduct.subscription.discount}%
                                                </span>
                                                <Crown className="w-3 h-3 lg:w-4 lg:h-4 text-yellow-500" />
                                            </div>
                                            <p className="text-xs lg:text-sm text-gray-600">Exclusive saving | Cancel anytime</p>
                                        </div>
                                    </div>
                                    <div className="text-right ml-2">
                                        <div className="line-through text-gray-500 text-xs lg:text-sm">₹{transformedProduct.price}</div>
                                        <div className="font-bold text-gray-900 text-sm lg:text-base">₹{subscriptionPrice}</div>
                                    </div>
                                </label>
                            )}

                            <label className="flex items-center justify-between cursor-pointer">
                                <div className="flex items-center gap-2 lg:gap-3">
                                    <input
                                        type="radio"
                                        name="purchase-option"
                                        value="onetime"
                                        checked={purchaseOption === 'onetime'}
                                        onChange={(e) => setPurchaseOption(e.target.value)}
                                        className="w-4 h-4 text-primary"
                                    />
                                    <span className="font-medium text-gray-900 text-sm lg:text-base">One Time Purchase</span>
                                </div>
                                <span className="font-bold text-gray-900 text-sm lg:text-base">₹{transformedProduct.price}</span>
                            </label>
                        </div>

                        <div className="flex flex-col sm:flex-row gap-3 lg:gap-4">
                            <Button
                                variant="outline"
                                onClick={handleAddToCart}
                                className="flex-1 h-12 border-2 border-gray-300 text-gray-900 font-semibold hover:border-gray-400">
                                ADD TO CART
                            </Button>
                            <Button
                                onClick={handleBuyNow}
                                className="flex-1 h-11 lg:h-12 bg-primary hover:bg-primary/90 text-white font-semibold text-sm lg:text-base">
                                BUY NOW
                            </Button>
                        </div>

                        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2 sm:gap-4 text-xs lg:text-sm text-gray-600">
                            <span className="flex items-center gap-1">
                                <span className="font-semibold text-gray-900">{transformedProduct.socialProof.soldRecently} Sold</span>
                                recently
                            </span>
                            <span className="hidden sm:block">|</span>
                            <span className="flex items-center gap-1">
                                <span className="font-semibold text-gray-900">{transformedProduct.socialProof.viewsThisWeek} views</span>
                                this week
                            </span>
                        </div>

                        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2 sm:gap-1 text-xs lg:text-sm text-gray-600">
                            <div className="flex items-center gap-1">
                                <Check className="w-3 h-3 lg:w-4 lg:h-4 text-green-500" />
                                <span>Free Shipping over ₹{transformedProduct.shipping.freeShippingThreshold}</span>
                            </div>
                            <div className="flex items-center gap-1">
                                <Check className="w-3 h-3 lg:w-4 lg:h-4 text-green-500" />
                                <span>Try risk-free for 30 days or your money back</span>
                            </div>
                        </div>

                        {/* Product Attributes */}
                        <div className="grid grid-cols-3 lg:grid-cols-5 gap-3 lg:gap-4 pt-4 lg:pt-6 border-t">
                            {transformedProduct.attributes.paraben_free && (
                                <div className="text-center">
                                    <div className="text-xl lg:text-2xl mb-1 lg:mb-2">🚫</div>
                                    <div className="text-xs">
                                        <div className="font-medium text-gray-900">Paraben</div>
                                        <div className="text-gray-600">Free</div>
                                    </div>
                                </div>
                            )}
                            {transformedProduct.attributes.sulfate_free && (
                                <div className="text-center">
                                    <div className="text-xl lg:text-2xl mb-1 lg:mb-2">🧪</div>
                                    <div className="text-xs">
                                        <div className="font-medium text-gray-900">Sulfate</div>
                                        <div className="text-gray-600">Free</div>
                                    </div>
                                </div>
                            )}
                            {transformedProduct.attributes.clinically_tested && (
                                <div className="text-center">
                                    <div className="text-xl lg:text-2xl mb-1 lg:mb-2">🔬</div>
                                    <div className="text-xs">
                                        <div className="font-medium text-gray-900">Clinically</div>
                                        <div className="text-gray-600">Tested</div>
                                    </div>
                                </div>
                            )}
                            {transformedProduct.attributes.cruelty_free && (
                                <div className="text-center">
                                    <div className="text-xl lg:text-2xl mb-1 lg:mb-2">🐰</div>
                                    <div className="text-xs">
                                        <div className="font-medium text-gray-900">Cruelty</div>
                                        <div className="text-gray-600">Free</div>
                                    </div>
                                </div>
                            )}
                            {transformedProduct.attributes.vegan && (
                                <div className="text-center">
                                    <div className="text-xl lg:text-2xl mb-1 lg:mb-2">🌱</div>
                                    <div className="text-xs">
                                        <div className="font-medium text-gray-900">100%</div>
                                        <div className="text-gray-600">Vegan</div>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Key Ingredients Section */}
                {transformedProduct.ingredients.length > 0 && (
                    <div className="mb-12">
                        <h2 className="text-2xl font-bold text-gray-900 mb-6">Key Ingredients</h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {transformedProduct.ingredients.map((ingredient, index) => (
                                <div
                                    key={index}
                                    className="bg-gray-50 p-4 rounded-lg">
                                    <div className="flex items-center justify-between mb-2">
                                        <h3 className="font-semibold text-gray-900">{ingredient.name}</h3>
                                        {ingredient.concentration && (
                                            <Badge
                                                variant="outline"
                                                className="text-xs">
                                                {ingredient.concentration}
                                            </Badge>
                                        )}
                                    </div>
                                    <p className="text-sm text-gray-600">{ingredient.purpose}</p>
                                    {ingredient.featured && <Badge className="mt-2 bg-green-100 text-green-700 text-xs">Featured</Badge>}
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* How to Use Section */}
                {transformedProduct.howToUse.length > 0 && (
                    <div className="mb-12">
                        <h2 className="text-2xl font-bold text-gray-900 mb-6">How to Use</h2>
                        <div className="space-y-4">
                            {transformedProduct.howToUse.map((step, index) => (
                                <div
                                    key={index}
                                    className="flex gap-4 p-4 bg-gray-50 rounded-lg">
                                    <div className="flex-shrink-0 w-8 h-8 bg-primary text-white rounded-full flex items-center justify-center font-semibold text-sm">
                                        {step.step}
                                    </div>
                                    <p className="text-gray-700 flex-1">{step.instruction}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Product Description */}
                {transformedProduct.description && (
                    <div className="mb-12">
                        <h2 className="text-2xl font-bold text-gray-900 mb-6">Product Description</h2>
                        <div className="prose max-w-none">
                            <p className="text-gray-700 leading-relaxed">{transformedProduct.description}</p>
                        </div>
                    </div>
                )}

                {/* FAQs Section */}
                {transformedProduct.faqs.length > 0 && (
                    <div className="mb-12">
                        <div className="text-center mb-10">
                            <h2 className="text-3xl font-bold text-gray-900 mb-3">Frequently Asked Questions</h2>
                            <p className="text-gray-600 max-w-2xl mx-auto">
                                Got questions? We've got answers. Find everything you need to know about this product.
                            </p>
                        </div>

                        <div className="max-w-4xl mx-auto">
                            <Accordion
                                type="single"
                                collapsible
                                className="w-full space-y-4">
                                {transformedProduct.faqs.map((faq, index) => (
                                    <AccordionItem
                                        key={index}
                                        value={`faq-${index}`}
                                        className="border border-gray-200 rounded-xl bg-white shadow-sm hover:shadow-md transition-shadow duration-200">
                                        <AccordionTrigger className="text-left px-6 py-5 hover:no-underline group">
                                            <div className="flex items-start gap-4 w-full">
                                                <div className="flex-shrink-0 w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center mt-0.5">
                                                    <span className="text-primary font-semibold text-sm">Q</span>
                                                </div>
                                                <div className="flex-1 text-left">
                                                    <h3 className="font-semibold text-gray-900 group-hover:text-primary transition-colors duration-200 text-base lg:text-lg leading-relaxed">
                                                        {faq.question}
                                                    </h3>
                                                </div>
                                            </div>
                                        </AccordionTrigger>
                                        <AccordionContent className="px-6 pb-6">
                                            <div className="flex gap-4">
                                                <div className="flex-shrink-0 w-8 h-8 bg-green-50 rounded-full flex items-center justify-center">
                                                    <span className="text-green-600 font-semibold text-sm">A</span>
                                                </div>
                                                <div className="flex-1 pt-1">
                                                    <p className="text-gray-700 leading-relaxed text-base">{faq.answer}</p>
                                                </div>
                                            </div>
                                        </AccordionContent>
                                    </AccordionItem>
                                ))}
                            </Accordion>

                            {/* Additional help section */}
                            <div className="mt-8 p-6 bg-gradient-to-r from-primary/5 to-blue-50 rounded-2xl border border-primary/10">
                                <div className="text-center">
                                    <h3 className="font-semibold text-gray-900 mb-2">Still have questions?</h3>
                                    <p className="text-gray-600 text-sm mb-4">Our skincare experts are here to help you find the perfect solution.</p>
                                    <Button
                                        variant="outline"
                                        className="border-primary text-primary hover:bg-primary hover:text-white">
                                        Contact Support
                                    </Button>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            <Separator className="my-8" />
            <FrequentlyBoughtTogether />
        </div>
    )
}

export default ProductDetails

