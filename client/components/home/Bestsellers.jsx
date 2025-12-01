'use client'

import { useState, useEffect } from 'react'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { cn } from '@/lib/utils'
import { ProductCard } from '../common/ProductCard'
import { Heading } from '../ui/heading'
import { Carousel, CarouselContent, CarouselItem, CarouselPrevious, CarouselNext } from '@/components/ui/carousel'
import { useProductsByCategory, useProducts, transformProductData } from '@/hooks/useProducts'
import { Skeleton } from '@/components/ui/skeleton'

const Bestsellers = () => {
    const [activeTab, setActiveTab] = useState('trending')

    // Available categories based on the API constants
    const categories = [
        { id: 'trending', label: 'Trending' },
        { id: 'cleanser', label: 'Cleanser' },
        { id: 'toner', label: 'Toner' },
        { id: 'serum', label: 'Serum' },
        { id: 'moisturizer', label: 'Moisturizer' },
        { id: 'face-oil', label: 'Face Oil' },
        { id: 'combos', label: 'Combo' }
    ]

    // Fetch products for the active category
    const {
        data: apiResponse,
        isLoading,
        error
    } = activeTab === 'trending'
        ? useProducts({
              page: 1,
              limit: 20,
              badges: 'trending'
          })
        : useProductsByCategory(activeTab, {
              page: 1,
              limit: 20
          })

    // Transform API products to match ProductCard format
    const products = apiResponse?.data?.products?.map(transformProductData) || []

    const handleTabChange = (value) => {
        setActiveTab(value)
    }

    // Loading skeleton component
    const ProductSkeleton = () => (
        <div className="basis-[55%] sm:basis-1/2 md:basis-1/3 lg:basis-1/4 xl:basis-1/5 pl-4">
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
        <section className="py-2 sm:py-16 lg:py-20 bg-white">
            <div className="max-w-7xl mx-auto">
                <div className="px-4 sm:px-6 lg:px-8 mb-2 sm:mb-8">
                    <Heading className='mb-2 max-sm:text-3xl' title="Bestsellers" />
                </div>

                <Tabs
                    value={activeTab}
                    onValueChange={handleTabChange}
                    className="w-full">
                    {/* Desktop Tabs */}
                    <div className="hidden sm:flex justify-center mb-12 px-4 sm:px-6 lg:px-8">
                        <TabsList className="flex justify-center h-fit gap-4 bg-transparent border-0 pl-24  mx-auto overflow-x-auto">
                            {categories.map((category) => (
                                <TabsTrigger
                                    key={category.id}
                                    value={category.id}
                                    className={cn(
                                        'rounded-lg px-6 py-1 text-base font-medium min-w-[140px]',
                                        'transition-all duration-300',
                                        'data-[state=active]:bg-primary data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=active]:scale-105',
                                        'data-[state=inactive]:bg-white data-[state=inactive]:border data-[state=inactive]:border-gray-200 data-[state=inactive]:text-gray-600 data-[state=inactive]:hover:bg-gray-50 data-[state=inactive]:hover:border-gray-300 cursor-pointer'
                                    )}>
                                    {category.label}
                                </TabsTrigger>
                            ))}
                        </TabsList>
                    </div>

                    {/* Mobile Scrollable Tabs */}
                    <div className="sm:hidden mb-2">
                        <div className="relative">
                            <div className="overflow-x-auto scrollbar-hide">
                                <TabsList className="flex gap-3 bg-transparent border-0 p-0 w-max px-4 sm:px-6 lg:px-8">
                                    {categories.map((category) => (
                                        <TabsTrigger
                                            key={category.id}
                                            value={category.id}
                                            className={cn(
                                                'rounded-lg px-5 py-2 text-sm font-medium whitespace-nowrap',
                                                'transition-all duration-200',
                                                'data-[state=active]:bg-primary data-[state=active]:text-white data-[state=active]:shadow-md cursor-pointer scrollbar-hide',
                                                'data-[state=inactive]:bg-white data-[state=inactive]:border data-[state=inactive]:border-gray-200 data-[state=inactive]:shadow-sm cursor-pointer scrollbar-hide'
                                            )}>
                                            {category.label}
                                        </TabsTrigger>
                                    ))}
                                </TabsList>
                            </div>
                        </div>
                    </div>

                    {categories.map((category) => (
                        <TabsContent
                            key={category.id}
                            value={category.id}
                            className="mt-0">
                            {isLoading && activeTab === category.id ? (
                                // Loading state
                                <Carousel
                                    opts={{
                                        align: 'start',
                                        dragFree: true
                                    }}
                                    className="w-full">
                                    <CarouselContent className="-ml-4 px-4 sm:px-6 lg:px-8">
                                        {[...Array(5)].map((_, index) => (
                                            <CarouselItem key={index}>
                                                <ProductSkeleton />
                                            </CarouselItem>
                                        ))}
                                    </CarouselContent>
                                </Carousel>
                            ) : error && activeTab === category.id ? (
                                // Error state
                                <div className="col-span-full text-center py-10 sm:py-20 text-gray-500">
                                    <p className="text-lg font-semibold text-red-600">Something went wrong!</p>
                                    <p className="mt-1 text-sm">Unable to load products. Please try again later.</p>
                                </div>
                            ) : activeTab === category.id && products?.length > 0 ? (
                                // Products display
                                <Carousel
                                    opts={{
                                        align: 'start',
                                        dragFree: true
                                    }}
                                    className="w-full">
                                    <CarouselContent className="-ml-4 px-4 sm:px-6 lg:px-8">
                                        {products.map((product) => (
                                            <CarouselItem
                                                key={product.id}
                                                className="basis-[55%] sm:basis-1/2 md:basis-1/3 lg:basis-1/4 pl-4 max-sm:pl-2">
                                                <ProductCard product={product} />
                                            </CarouselItem>
                                        ))}
                                    </CarouselContent>
                                    <div className="hidden md:block">
                                        <CarouselPrevious className="absolute left-2 top-1/2 -translate-y-1/2" />
                                        <CarouselNext className="absolute right-2 top-1/2 -translate-y-1/2" />
                                    </div>
                                </Carousel>
                            ) : activeTab === category.id ? (
                                // Empty state
                                <div className="col-span-full text-center py-10 sm:py-20 text-gray-500">
                                    <p className="text-lg font-semibold">Coming Soon!</p>
                                    <p className="mt-1 text-sm">Exciting new products are on the way for our {category.label} collection.</p>
                                </div>
                            ) : null}
                        </TabsContent>
                    ))}
                </Tabs>
            </div>
        </section>
    )
}

export default Bestsellers

