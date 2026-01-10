'use client'

import Image from 'next/image'
import { Button } from '@/components/ui/button'
import { Sun, Sunset, Moon, ChevronRight, ShoppingBag } from 'lucide-react'
import { useSkinProfile } from '@/hooks/useSkinProfile'
import Link from 'next/link'
import useCartStore from '@/store/cartStore'
import { toast } from 'sonner'
import { productService } from '@/services/productService'
import { useState } from 'react'

const getPrimaryImage = (images) => {
    if (!images || images.length === 0) return '/images/product-placeholder.png'
    const primary = images.find((img) => img.isPrimary)
    return primary ? primary.url : images[0].url
}

const RoutineStep = ({ step }) => {
    const hasProduct = !!step.recommendedProduct
    const product = step.recommendedProduct
    const addToCart = useCartStore(state => state.addToCart)
    const [isLoading, setIsLoading] = useState(false)

    const handleAddToCart = async () => {
        if (!product) return
        setIsLoading(true)
        try {
            const fullProductResponse = await productService.getProductById(product._id)
            const fullProduct = fullProductResponse.data

            if (!fullProduct || !fullProduct.variants || fullProduct.variants.length === 0) {
                toast.error('This product cannot be added to the cart right now.')
                return
            }
            
            const defaultVariant = fullProduct.variants[0]
            const productToAdd = {
                id: fullProduct._id,
                name: fullProduct.name,
                image: product.images?.[0]?.url || product.image,
                slug: fullProduct.slug,
                selectedSize: defaultVariant.size,
                variantId: defaultVariant._id,
                price: defaultVariant.price.discounted || defaultVariant.price.original,
                quantity: 1
            };
            addToCart(productToAdd)
            toast.success(`${fullProduct.name} added to cart!`)
        } catch (error) {
            toast.error('Failed to add product to cart. Please try again.')
            console.error(error)
        } finally {
            setIsLoading(false)
        }
    }

    return (
        <div className="p-4 border-b border-gray-100 last:border-b-0">
            <div className="flex items-start space-x-4">
                {hasProduct && (
                    <div className="relative w-16 h-16 lg:w-20 lg:h-20 rounded-lg overflow-hidden bg-gray-50 border border-gray-100 shrink-0">
                        <Image
                            src={getPrimaryImage(product.images)}
                            alt={product.name}
                            fill
                            className="object-cover"
                        />
                    </div>
                )}
                <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-1">
                        <span className="text-sm font-medium text-gray-500">Step {step.step}:</span>
                        <span className="text-sm font-semibold text-gray-900">{step.productType}</span>
                    </div>
                    <p className=" text-sm text-gray-700 leading-relaxed mb-3">{step.description}</p>
                    {hasProduct && (
                        <div className="hidden md:flex flex-col space-y-2 mt-2">
                            <span className="text-sm font-medium text-gray-700">Product: {product.name}</span>
                            <div className="flex items-center space-x-2">
                                <Link href={`/products/${product.slug}/${product._id}`} passHref target='_blank'>
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        className="text-primary border-primary hover:bg-primary hover:text-white">
                                        See Product <ChevronRight className="h-4 w-4 ml-1" />
                                    </Button>
                                </Link>
                                <Button
                                    variant="default"
                                    size="sm"
                                    onClick={handleAddToCart}
                                    disabled={isLoading}
                                    className="bg-primary text-white hover:bg-primary/90"
                                >
                                    {isLoading ? 'Adding...' : 'Add to Cart'}
                                </Button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
            {hasProduct && (
                <div className="flex md:hidden flex-col space-y-2 mt-2">
                    <span className="text-sm font-medium text-gray-700">Product: {product.name}</span>
                    <div className="flex items-center space-x-2">
                        <Link href={`/products/${product.slug}/${product._id}`} passHref target='_blank'>
                            <Button
                                variant="outline"
                                size="sm"
                                className="text-primary border-primary hover:bg-primary hover:text-white">
                                See Product <ChevronRight className="h-4 w-4 ml-1" />
                            </Button>
                        </Link>
                        <Button
                            variant="default"
                            size="sm"
                            onClick={handleAddToCart}
                            disabled={isLoading}
                            className="bg-primary text-white hover:bg-primary/90"
                        >
                            {isLoading ? 'Adding...' : 'Add to Cart'}
                        </Button>
                    </div>
                </div>
            )}
        </div>
    )
}

const RoutineSection = ({ title, icon: Icon, steps, iconColor, bgColor, borderColor }) => (
    <div className={`border ${borderColor} ${bgColor} rounded-lg`}>
        <div className="flex items-center space-x-3 p-4">
            <div className={`p-2 rounded-lg ${bgColor} ${borderColor} border`}>
                <Icon className={`h-5 w-5 ${iconColor}`} />
            </div>
            <h2 className="text-lg font-medium text-gray-900">{title}</h2>
        </div>
        <div className="space-y-0 bg-white rounded-b-lg">
            {steps && steps.length > 0 ? (
                steps.map((stepInfo) => <RoutineStep key={stepInfo.step} step={stepInfo} />)
            ) : (
                <p className="p-4 text-center text-gray-500">No steps in this routine yet.</p>
            )}
        </div>
    </div>
)

const SavedRoutinesPage = () => {
    const { data: skinProfile, isLoading, isError ,error} = useSkinProfile()
    const addToCart = useCartStore(state => state.addToCart)
    const [isAddingAll, setIsAddingAll] = useState(false)

    const handleAddAllToCart = async () => {
        if (!skinProfile || !skinProfile.skinRoutine) return
        setIsAddingAll(true)

        try {
            const allProductSteps = [
                ...(skinProfile.skinRoutine.morning || []),
                ...(skinProfile.skinRoutine.evening || []),
                ...(skinProfile.skinRoutine.night || [])
            ]
            .filter(step => step.recommendedProduct)

            const uniqueProductIds = [...new Set(allProductSteps.map(step => step.recommendedProduct._id))]

            if (uniqueProductIds.length === 0) {
                toast.info("No products available to add to cart.")
                return
            }

            const productPromises = uniqueProductIds.map(id => productService.getProductById(id))
            const productResponses = await Promise.all(productPromises)

            let addedCount = 0
            productResponses.forEach(response => {
                const fullProduct = response.data
                if (fullProduct && fullProduct.variants && fullProduct.variants.length > 0) {
                    const defaultVariant = fullProduct.variants[0]
                    const productToAdd = {
                        id: fullProduct._id,
                        name: fullProduct.name,
                        image: fullProduct.images?.[0]?.url || fullProduct.image,
                        slug: fullProduct.slug,
                        selectedSize: defaultVariant.size,
                        variantId: defaultVariant._id,
                        price: defaultVariant.price.discounted || defaultVariant.price.original,
                        quantity: 1
                    };
                    addToCart(productToAdd)
                    addedCount++
                }
            })

            if (addedCount > 0) {
                toast.success(`${addedCount} product(s) have been added to your cart!`)
            }

        } catch (error) {
            toast.error("An error occurred while adding products to the cart.")
            console.error(error)
        } finally {
            setIsAddingAll(false)
        }
    }


    if (isLoading) {
        return (
            <div className="p-4 lg:p-6 text-center">
                <p>Loading your saved routines...</p>
            </div>
        )
    }

    if (isError) {
        if (error ) {
            return (
                <div className="p-4 lg:p-6 text-center text-gray-500">
                    <p>{error.message }</p>
                    
                    {/* <p>You don&apos;t have a skin profile yet. Complete a skin analysis to get started!</p> */}
                </div>
            )
        }
        return (
            <div className="p-4 lg:p-6 text-center text-red-500">
                <p>Could not load your routines. Please try again later.</p>
            </div>
        )
    }

    const { skinRoutine } = skinProfile || {}

    const hasRoutines = skinRoutine && (skinRoutine.morning?.length || skinRoutine.evening?.length || skinRoutine.night?.length)

    if (!hasRoutines) {
        return (
            <div className="p-4 lg:p-6 text-center">
                <p>You don&apos;t have any saved routines yet. Get a consultation to build your routine!</p>
            </div>
        )
    }

    const routineConfig = [
        {
            title: 'Morning Routine',
            icon: Sun,
            steps: skinRoutine.morning,
            iconColor: 'text-yellow-600',
            bgColor: 'bg-yellow-50',
            borderColor: 'border-yellow-100'
        },
        {
            title: 'Evening Routine',
            icon: Sunset,
            steps: skinRoutine.evening,
            iconColor: 'text-orange-600',
            bgColor: 'bg-orange-50',
            borderColor: 'border-orange-100'
        },
        {
            title: 'Night Routine',
            icon: Moon,
            steps: skinRoutine.night,
            iconColor: 'text-blue-600',
            bgColor: 'bg-blue-50',
            borderColor: 'border-blue-100'
        }
    ]

    return (
        <div className="p-4 lg:p-6">
            <div className="flex justify-end mb-4">
                <Button onClick={handleAddAllToCart} disabled={isAddingAll}>
                    <ShoppingBag className="h-4 w-4 mr-2" />
                    {isAddingAll ? 'Adding products...' : 'Add all products to cart'}
                </Button>
            </div>
            <div className="grid grid-cols-1 gap-6 lg:gap-8">
                {routineConfig.map((routine) => (
                    <RoutineSection key={routine.title} {...routine} />
                ))}
            </div>
        </div>
    )
}

export default SavedRoutinesPage
