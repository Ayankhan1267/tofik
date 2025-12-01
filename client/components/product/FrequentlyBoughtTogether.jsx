'use client'

import { ProductCard } from '../common/ProductCard'
import { Heading } from '../ui/heading'
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from '@/components/ui/carousel'
import { Skeleton } from '@/components/ui/skeleton'

const FrequentlyBoughtTogether = ({ products = [] }) => {
    // Handle both array of product objects and array of product IDs
    const productList = Array.isArray(products) ? products : []

    // console.log('productList', productList)

    // Loading skeleton component
    const ProductSkeleton = () => (
        <div className="basis-[55%] sm:basis-1/2 md:basis-1/3 lg:basis-1/4 xl:basis-1/5 pl-4 max-sm:pl-2">
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100/80 overflow-hidden h-[580px] flex flex-col">
                <Skeleton className="h-[240px] w-full flex-shrink-0" />
                <div className="p-4 flex flex-col flex-1 space-y-4">
                    <Skeleton className="h-12 w-3/4" />
                    <Skeleton className="h-4 w-1/2" />
                    <Skeleton className="h-5 w-4/5" />
                    <Skeleton className="h-5 w-2/3" />
                    <Skeleton className="h-8 w-full" />
                    <div className="flex gap-2">
                        <Skeleton className="h-8 w-16" />
                        <Skeleton className="h-8 w-16" />
                        <Skeleton className="h-8 w-16" />
                    </div>
                    <div className="flex justify-between items-center">
                        <Skeleton className="h-6 w-20" />
                        <Skeleton className="h-4 w-16" />
                    </div>
                    <Skeleton className="h-12 w-full mt-auto" />
                </div>
            </div>
        </div>
    )

    return (
        <section className="py-2 md:mb-4">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                {/* Section Header */}
                <div className="mb-2 md:mb-8">
                    <Heading className='text-2xl lg:text-3xl font-bold mb-0' title="Frequently Bought Together" />
                </div>

                {/* Products Carousel */}
                {productList.length > 0 ? (
                    <Carousel
                        opts={{
                            align: 'start',
                            dragFree: true
                        }}
                        className="w-full">
                        <CarouselContent className="-ml-4">
                            {productList.map((product) => (
                                <CarouselItem
                                    key={product.id || product._id}
                                    className="basis-[55%] sm:basis-1/2 md:basis-1/3 lg:basis-1/4 xl:basis-1/4 pl-4 max-sm:pl-2">
                                    <ProductCard product={product} />
                                </CarouselItem>
                            ))}
                        </CarouselContent>
                        <div className="hidden md:block">
                            <CarouselPrevious className="absolute left-2 top-1/2 -translate-y-1/2" />
                            <CarouselNext className="absolute right-2 top-1/2 -translate-y-1/2" />
                        </div>
                    </Carousel>
                ) : (
                    <div className="text-center py-12">
                        <p className="text-gray-500 text-lg">No frequently bought together products available.</p>
                    </div>
                )}
            </div>
        </section>
    )
}

export default FrequentlyBoughtTogether

