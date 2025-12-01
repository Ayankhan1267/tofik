'use client'

import { ProductCard } from '../common/ProductCard'
import { Heading } from '../ui/heading'
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from '@/components/ui/carousel'
import { useProducts, transformProductData } from '@/hooks/useProducts'
import { Skeleton } from '@/components/ui/skeleton'

const CustomerFavorites = () => {
    // Fetch products with "customer-favorite" badge
    const {
        data: apiResponse,
        isLoading,
        error
    } = useProducts({
        page: 1,
        limit: 20,
        badges: 'customer-favorite',
        sortBy: 'createdAt',
        sortOrder: 'desc'
    })

    // Transform API products to match ProductCard format
    const favoriteProducts = apiResponse?.data?.products?.map(transformProductData) || []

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
        <section className="py-2 sm:py-16 lg:py-20 bg-white">
            <div className="max-w-7xl mx-auto">
                <div className="px-4 sm:px-6 lg:px-8 mb-2 sm:mb-8">
                    <Heading className='mb-2 text-3xl' title="Most Loved Products" />
                </div>

                {isLoading ? (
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
                ) : error ? (
                    // Error state
                    <div className="text-center py-10 sm:py-20 text-gray-500">
                        <p className="text-lg font-semibold text-red-600">Something went wrong!</p>
                        <p className="mt-1 text-sm">Unable to load customer favorites. Please try again later.</p>
                    </div>
                ) : favoriteProducts?.length > 0 ? (
                    // Products display
                    <Carousel
                        opts={{
                            align: 'start',
                            dragFree: true
                        }}
                        className="w-full">
                        <CarouselContent className="-ml-4 px-4 sm:px-6 lg:px-8">
                            {favoriteProducts.map((product) => (
                                <CarouselItem
                                    key={product.id}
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
                    // Empty state
                    <div className="text-center py-10 sm:py-20 text-gray-500">
                        <p className="text-lg font-semibold">No Customer Favorites Yet!</p>
                        <p className="mt-1 text-sm">Check back soon to see what our customers love most.</p>
                    </div>
                )}
            </div>
        </section>
    )
}

export default CustomerFavorites
