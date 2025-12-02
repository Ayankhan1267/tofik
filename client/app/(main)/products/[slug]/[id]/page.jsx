'use client'

import { useState, useEffect, Fragment } from 'react'
import Image from 'next/image'
import { useParams } from 'next/navigation'
import { Star, Heart, ShoppingCart, Info, BookOpenCheck, HelpCircle, Sparkles, BadgeCheck } from 'lucide-react'
import { Breadcrumb, BreadcrumbList, BreadcrumbItem, BreadcrumbLink, BreadcrumbSeparator, BreadcrumbPage } from '@/components/ui/breadcrumb'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { ProductImageCarousel } from '@/components/product/ProductImageCarousel'
import { cn } from '@/lib/utils'
import useCartStore from '@/store/cartStore'
import { toast } from 'sonner';
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from '@/components/ui/accordion'
import FrequentlyBoughtTogether from '@/components/product/FrequentlyBoughtTogether'
import { Separator } from '@/components/ui/separator'
import { useProduct } from '@/hooks/useProducts'
import { Skeleton } from '@/components/ui/skeleton'
import CustomerReviews from '@/components/common/Review/CustomerReviews'
import {
    Carousel,
    CarouselContent,
    CarouselItem,
} from "@/components/ui/carousel";
import Autoplay from "embla-carousel-autoplay";
import ProductPoster from '@/components/product/ProductPoster';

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
    const [showStickyButton, setShowStickyButton] = useState(false)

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
            reviewCount: 8, // Default as not in API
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
            },
            frequentlyBoughtTogether: (product.frequentlyUsedProducts || [])
                .map((frequentlyProduct) => {
                    const defaultVariant = frequentlyProduct.variants?.find((v) => v.isDefault) || frequentlyProduct.variants?.[0]
                    const primaryImage = frequentlyProduct.images?.find((img) => img.isPrimary)?.url || frequentlyProduct.images?.[0]?.url

                    const variants =
                        frequentlyProduct.variants?.map((variant) => ({
                            id: variant._id || variant.id,
                            size: variant.size,
                            price: variant.price?.discounted || variant.price,
                            originalPrice: variant.price?.original || variant.price,
                            stock: variant.stock,
                            sku: variant.sku,
                            weight: variant.weight,
                            isDefault: variant.isDefault || false,
                            slug: variant.slug || ''
                        })) || []

                    return {
                        id: frequentlyProduct._id || frequentlyProduct.id,
                        name: frequentlyProduct.name,
                        category: frequentlyProduct.category,
                        image: primaryImage,
                        rating: 4.8,
                        reviewCount: 6,
                        price: defaultVariant?.price?.discounted || frequentlyProduct.currentPrice || frequentlyProduct.basePrice,
                        originalPrice: defaultVariant?.price?.original || frequentlyProduct.basePrice,
                        discount: frequentlyProduct.discountPercentage ? `${frequentlyProduct.discountPercentage}% OFF` : null,
                        variants: variants,
                        sizes: variants.map((v) => v.size),
                        defaultSize: defaultVariant?.size || '100g',
                        defaultVariantId: defaultVariant?._id || defaultVariant?.id,
                        badges: frequentlyProduct.badges || [],
                        skinConcerns: frequentlyProduct.skinConcerns || [],
                        description: frequentlyProduct.description || {},
                        images: frequentlyProduct.images || [],
                        slug: frequentlyProduct.slug || ''
                    }
                })
                .filter(Boolean)
        }
        : null

    const handleAddToCart = () => {
        if (!transformedProduct || !selectedVariant) return

        const finalPrice = transformedProduct.subscription.available
            ? Math.round(transformedProduct.price * (1 - transformedProduct.subscription.discount / 100))
            : transformedProduct.price

        addToCart({
            id: transformedProduct.id,
            name: transformedProduct.name,
            price: finalPrice,
            image: transformedProduct.images[0],
            selectedSize: selectedVariant.size,
            variantId: selectedVariant._id,
            quantity: quantity // Pass quantity correctly
        })

        toast.success(`${quantity} item(s) added to cart`)
        setQuantity(1) // Reset after adding
    }

    const handleBuyNow = () => {
        if (!transformedProduct || !selectedVariant) return

        const finalPrice = transformedProduct.subscription.available
            ? Math.round(transformedProduct.price * (1 - transformedProduct.subscription.discount / 100))
            : transformedProduct.price

        buyNow({
            id: transformedProduct.id,
            name: transformedProduct.name,
            price: finalPrice,
            image: transformedProduct.images[0],
            selectedSize: selectedVariant.size,
            variantId: selectedVariant._id,
            quantity: quantity // Pass quantity correctly
        })

        toast.success(`${quantity} item(s) added to cart`)
        setQuantity(1) // Reset after adding
    }

    const toggleFavorite = () => {
        setIsFavorite(!isFavorite)
    }

    const handleScrollToReviews = (e) => {
        e.preventDefault()
        const reviewsSection = document.getElementById('customer-reviews')
        if (reviewsSection) {
            reviewsSection.scrollIntoView({ behavior: 'smooth' })
        }
    }

    // Handle scroll for sticky button
    useEffect(() => {
        const handleScroll = () => {
            const scrollPosition = window.scrollY
            const windowHeight = window.innerHeight
            const documentHeight = document.documentElement.scrollHeight

            // Show sticky button when user scrolls past 50% of the viewport
            if (scrollPosition > windowHeight * 0.3) {
                setShowStickyButton(true)
            } else {
                setShowStickyButton(false)
            }
        }

        window.addEventListener('scroll', handleScroll)
        return () => window.removeEventListener('scroll', handleScroll)
    }, [])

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

    const accordionData = [
        {
          value: "item-1",
          title: "Product Details",
          icon: <Info className="h-5 w-5 text-gray-700" />,
          content: transformedProduct.description || "No product details available."
        },
        {
          value: "item-2",
          title: "How to Use",
          icon: <BookOpenCheck className="h-5 w-5 text-gray-700" />,
          content: (
            <div className="space-y-4 ">
                {transformedProduct.howToUse.map((step, index) => (
                    <div key={index} className="flex gap-4  items-center">
                        <div className="flex-shrink-0 w-8 h-8 bg-primary text-white rounded-full flex items-center justify-center font-semibold text-sm mt-1">{step.step}</div>
                        <p className="text-gray-700 flex-1">{step.instruction}</p>
                    </div>
                ))}
            </div>
          ) || "No usage instructions available."
        },
      ];

    return (
        <div className="min-h-screen bg-white">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2">
                <Breadcrumb className="mb-2 md:mb-8">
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

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-12 mb-2 md:mb-12 lg:mb-16">
                    <div className="relative">
                        <ProductImageCarousel images={transformedProduct.images} />
                        <div className="absolute top-4 right-4 lg:right-6 flex flex-col gap-2">
                            {transformedProduct.bestseller ? (
                                <Badge variant="bestseller">BESTSELLER</Badge>
                            ) : transformedProduct.newArrival ? (
                                <Badge variant="new">NEW</Badge>
                            ) : null}
                        </div>
                    </div>

                    <div className="space-y-2 lg:space-y-6">
                        <div>
                            <h1 className="text-2xl lg:text-3xl font-bold text-gray-900 mb-2">{transformedProduct.name}</h1>
                        </div>

                        <div className="flex items-center gap-2 h-5">
                            <div className="flex items-center bg-[#FAB12F] rounded-sm px-2 py-0.5">
                                <Star className="w-4 h-4 fill-white text-white" />
                                <span className="text-xs font-medium text-white ml-1">{transformedProduct.rating}</span>
                            </div>
                            {transformedProduct.reviewCount > 0 && (
                                <Fragment>
                                    <a
                                        href="#customer-reviews"
                                        onClick={handleScrollToReviews}
                                        className="flex items-center gap-1 cursor-pointer group">
                                        <BadgeCheck className="w-4 h-4 text-white  fill-green-600 transition-colors" />
                                        <span className="text-xs text-gray-500 group-hover:text-gray-800 underline transition-colors">
                                            ({transformedProduct.reviewCount} Verified Reviews)
                                        </span>
                                    </a>
                                </Fragment>
                            )}
                            {transformedProduct.reviewCount === 0 && <span className="text-xs text-gray-500">(0 reviews)</span>}
                        </div>

                        <p className="text-gray-900 font-medium text-sm lg:text-base">{transformedProduct.promise}</p>

                        <div className="flex items-center gap-2 lg:gap-3">
                            <span className="text-2xl lg:text-4xl font-bold text-gray-900">₹{transformedProduct.price}</span>
                            {transformedProduct.originalPrice > transformedProduct.price && (
                                <span className="text-lg text-gray-500 line-through">₹{transformedProduct.originalPrice}</span>
                            )}
                            {transformedProduct.discount &&  <span className="text-xs max-sm:text-[10px] bg-green-100 text-green-700 px-2 py-0.5 rounded-full font-medium">
                                    {transformedProduct.discount}
                                </span> }
                        </div>

                        {/* {transformedProduct.shortDescription && (
                            <p className="text-gray-700 leading-relaxed text-sm lg:text-base">{transformedProduct.shortDescription}</p>
                        )} */}

                        {/* Product Details */}
                        {/* <div className="bg-gray-50 rounded-lg p-4 space-y-3">
                            <div className="flex items-center gap-2">
                                <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                                <span className="text-sm font-medium text-gray-700">Skin Type:</span>
                                <span className="text-sm text-gray-900">{transformedProduct.skinType}</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                                <span className="text-sm font-medium text-gray-700">Category:</span>
                                <span className="text-sm text-gray-900">{transformedProduct.category}</span>
                                {transformedProduct.subcategory && (
                                    <>
                                        <span className="text-gray-400">•</span>
                                        <span className="text-sm text-gray-900">{transformedProduct.subcategory}</span>
                                    </>
                                )}
                            </div>
                        </div> */}

                        {/* Key Benefits */}
                        {/* {transformedProduct.keyBenefits.length > 0 && (
                            <div className="space-y-2">
                                <h3 className="font-semibold text-gray-900">Key Benefits:</h3>
                                <ul className="list-disc list-inside space-y-1 text-sm text-gray-700">
                                    {transformedProduct.keyBenefits.map((benefit, index) => (
                                        <li key={index}>{benefit}</li>
                                    ))}
                                </ul>
                            </div>
                        )} */}

                        {/* Skin Concerns */}
                        {transformedProduct.skinConcerns.length > 0 && (
                            <div className="space-y-2">
                                <h3 className="font-semibold text-gray-900">Skin Concerns:</h3>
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
                                <div className="flex flex-wrap gap-2">
                                    {transformedProduct.variants.map((variant) => (
                                        <button
                                            key={variant._id}
                                            onClick={() => setSelectedVariantId(variant._id)}
                                            className={cn(
                                                'px-4 py-2 border-2 rounded-lg cursor-pointer transition-all duration-200 text-sm font-medium',
                                                selectedVariant?._id === variant._id
                                                    ? 'border-primary bg-primary text-white'
                                                    : 'border-gray-300 bg-white text-gray-700 hover:border-gray-400'
                                            )}>
                                            {variant.size}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        )}

                        <div className="flex flex-row gap-3 lg:gap-4">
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

                        <div className="flex flex-row items-start sm:items-center gap-2 sm:gap-4 text-xs lg:text-sm text-gray-600">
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

                        {/* Product Attributes */}
                        <div className="grid grid-cols-5 gap-2 lg:gap-4 pt-4 lg:pt-6 border-t">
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

                {/* Accordion for Product Details & How to Use */}
                <div className="w-full py-4">
                    <Accordion type="single" collapsible className="w-full space-y-4 ">
                        {accordionData.map((item) => (
                        <AccordionItem value={item.value} key={item.value} className="border-2 border-gray-200 rounded-lg px-4">
                            <AccordionTrigger className="hover:no-underline">
                            <div className="flex items-center gap-3">
                                {item.icon}
                                <span className="font-semibold text-lg">{item.title}</span>
                            </div>
                            </AccordionTrigger>
                            <AccordionContent className="pt-2 text-base text-gray-600">
                                {item.content}
                            </AccordionContent>
                        </AccordionItem>
                        ))}
                    </Accordion>
                </div>

                {/* Key Ingredients Section */}
                {transformedProduct.ingredients.length > 0 && (
                    <div className="mb-4 space-y-4">
                        {/* Static Header styled like an Accordion Trigger */}
                        <div className="border border-gray-100 rounded-lg px-4 py-4 flex items-center gap-3">
                            <Sparkles className="h-5 w-5 text-gray-700" />
                            <span className="font-semibold text-lg">Key Ingredients</span>
                        </div>
                        
                        {/* Mobile View: Carousel */}
                        <div className="md:hidden">
                            <Carousel
                                plugins={[Autoplay({ delay: 3000, stopOnInteraction: true })]}
                                opts={{ loop: true, align: "start" }}
                                className="w-full"
                            >
                                <CarouselContent className="-ml-4">
                                    {transformedProduct.ingredients.map((ingredient, index) => (
                                        <CarouselItem key={index} className="pl-4 w-[100vw] ">
                                            <div className="bg-[#BFE5E8] p-4 rounded-lg h-full">
                                                <div className="flex items-center justify-between mb-2">
                                                    <h3 className="font-semibold text-gray-900">{ingredient.name}</h3>
                                                    {ingredient.concentration && (
                                                        <Badge variant="secondary" className="text-sm font-bold">{ingredient.concentration}</Badge>
                                                    )}
                                                </div>
                                                <p className="text-sm text-gray-600">{ingredient.purpose}</p>
                                                {ingredient.featured && (
                                                    <Badge variant="new" className="mt-2">Featured</Badge>
                                                )}
                                            </div>
                                        </CarouselItem>
                                    ))}
                                </CarouselContent>
                            </Carousel>
                        </div>

                        {/* Desktop View: Grid */}
                        <div className="hidden md:grid grid-cols-3 lg:grid-cols-3 gap-4">
                            {transformedProduct.ingredients.map((ingredient, index) => (
                                <div key={index} className="bg-[#BFE5E8] p-4 rounded-lg">
                                    <div className="flex items-center justify-between mb-2">
                                        <h3 className="font-semibold text-gray-900">{ingredient.name}</h3>
                                        {ingredient.concentration && (
                                            <Badge variant="secondary" className="text-sm font-bold">{ingredient.concentration}</Badge>
                                        )}
                                    </div>
                                    <p className="text-sm text-gray-600">{ingredient.purpose}</p>
                                    {ingredient.featured && (
                                        <Badge variant="new" className="mt-2">Featured</Badge>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* FAQs Section */}
                {transformedProduct.faqs.length > 0 && (
                    <div className="w-full mb-4">
                        <Accordion type="single" collapsible className="w-full space-y-4">
                            <AccordionItem value="faqs" className="border border-gray-200 rounded-lg px-4">
                                <AccordionTrigger className="hover:no-underline">
                                    <div className="flex items-center gap-3">
                                        <HelpCircle className="h-5 w-5 text-gray-700" />
                                        <span className="font-semibold text-lg">FAQs</span>
                                    </div>
                                </AccordionTrigger>
                                <AccordionContent className="pt-2 text-base text-gray-600">
                                    <Accordion type="single" collapsible className="w-full space-y-2">
                                        {transformedProduct.faqs.map((faq, index) => (
                                            <AccordionItem key={index} value={`faq-${index}`} className="border-none">
                                                <AccordionTrigger className="text-left font-semibold text-gray-800 hover:no-underline">
                                                    {faq.question}
                                                </AccordionTrigger>
                                                <AccordionContent className="text-gray-600 pb-2">
                                                    {faq.answer}
                                                </AccordionContent>
                                            </AccordionItem>
                                        ))}
                                    </Accordion>
                                </AccordionContent>
                            </AccordionItem>
                        </Accordion>
                    </div>
                )}

                {/* Review Section */}
                <div id="customer-reviews" className="scroll-mt-20">
                    <CustomerReviews 
                        productId={transformedProduct.id} 
                        productName={transformedProduct.name}
                        productImage={transformedProduct.images?.[0]}
                    />
                </div>
            </div>

            <FrequentlyBoughtTogether products={transformedProduct?.frequentlyBoughtTogether || []} />
                
            <ProductPoster/>

            {/* Sticky Action Buttons */}
            {/* {showStickyButton && (
                <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 mb-20">
                    <Button
                        variant="outline"
                        onClick={handleAddToCart}
                        size="sm"
                        className="h-10 px-4 bg-white border-2 border-gray-300 text-gray-900 font-semibold hover:border-gray-400 shadow-lg">
                        <ShoppingCart className="w-4 h-4 mr-2" />
                        Add to Cart
                    </Button>
                    <Button
                        onClick={handleBuyNow}
                        size="sm"
                        className="h-10 px-4 bg-primary hover:bg-primary/90 text-white font-semibold shadow-lg">
                        <Heart className="w-4 h-4 mr-2" />
                        Buy Now
                    </Button>
                </div>
            )} */}

            {/* Sticky Bottom Add to Cart Section - Mobile Only */}
            {showStickyButton && (
                <div className="fixed bottom-0 left-0 right-0 md:hidden z-50 bg-primary border-t border-gray-200 shadow-2xl">
                    <div className="px-4 py-3 flex items-center justify-between gap-3">
                        {/* Quantity Control */}
                        <div className="flex items-center border-2 border-gray-300 rounded-lg bg-white">
                            <button
                                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                                className="w-8 h-8 flex items-center justify-center text-gray-600 hover:text-gray-900 transition-colors font-bold text-lg">
                                −
                            </button>
                            <span className="w-12 h-8 flex items-center justify-center font-semibold text-gray-900 border-l border-r border-gray-300">
                                {quantity}
                            </span>
                            <button
                                onClick={() => setQuantity(quantity + 1)}
                                className="w-8 h-8 flex items-center justify-center text-gray-600 hover:text-gray-900 transition-colors font-bold text-lg">
                                +
                            </button>
                        </div>

                        {/* Total Price Display */}
                        <div className="flex flex-col min-w-fit">
                            <span className="text-xs text-white">Total</span>
                            <span className="text-lg font-bold text-white">
                                ₹{(transformedProduct.subscription.available
                                    ? Math.round(transformedProduct.price * (1 - transformedProduct.subscription.discount / 100))
                                    : transformedProduct.price) * quantity}
                            </span>
                        </div>

                        {/* Add to Cart Button */}
                        <button
                            onClick={handleAddToCart}
                            className="flex-1 h-8 max-w-fit px-4 bg-white hover:bg-gray-300 text-black font-bold rounded-lg transition-colors duration-200 flex items-center justify-center gap-2 text-sm">
                            <ShoppingCart className="w-5 h-5" />
                            Add To Cart
                        </button>
                    </div>
                </div>
            )}
        </div>
    )
}

export default ProductDetails
