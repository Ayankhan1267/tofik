'use client'

import { useState } from 'react'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { cn } from '@/lib/utils'
import { ProductCard } from '../common/ProductCard'
import { Heading } from '../ui/heading'
import { Carousel, CarouselContent, CarouselItem, CarouselPrevious, CarouselNext } from '@/components/ui/carousel'

const Bestsellers = () => {
    const [activeTab, setActiveTab] = useState('sunscreen')

    const categories = [
        { id: 'sunscreen', label: 'Sunscreen' },
        { id: 'moisturizer', label: 'Moisturizer' },
        { id: 'serum', label: 'Serum' },
        { id: 'face-wash', label: 'Face wash' },
        { id: 'toner', label: 'Toner' },
        { id: 'night-cream', label: 'Night Cream' }
    ]

    const products = {
        sunscreen: [
            {
                id: 1,
                name: 'Bello Sunscreen Lotion SPF 50+',
                category: 'All Skin Types',
                image: '/images/product1.png',
                rating: 4.9,
                reviewCount: 179,
                price: 499,
                originalPrice: 624,
                discount: '20% OFF',
                sizes: ['100g', '80g', '50g'],
                defaultSize: '100g',
                bestseller: true
            },
            {
                id: 2,
                name: 'Japanese Sunscreen Gel SPF 70 PA+',
                category: 'All Skin Types',
                image: '/images/product2.png',
                rating: 4.8,
                reviewCount: 212,
                price: 599,
                originalPrice: 750,
                discount: '20% OFF',
                sizes: ['100g', '80g', '50g'],
                defaultSize: '100g',
                bestseller: true
            }
        ],
        moisturizer: [
            {
                id: 3,
                name: 'Hydrating Day Moisturizer',
                category: 'Dry to Normal Skin',
                image: '/images/product-img.png',
                rating: 4.7,
                reviewCount: 165,
                price: 399,
                originalPrice: 499,
                discount: '20% OFF',
                sizes: ['100g', '50g'],
                defaultSize: '100g',
                bestseller: true
            }
        ],
        serum: [
            {
                id: 5,
                name: '10% Niacinamide Serum with Vitamin C',
                category: 'Oily & Acne-Prone Skin',
                image: '/images/product-img.png',
                rating: 4.9,
                reviewCount: 302,
                price: 549,
                originalPrice: 699,
                discount: '21% OFF',
                sizes: ['30ml', '15ml'],
                defaultSize: '30ml',
                bestseller: true
            }
        ],
        'face-wash': [],
        toner: [],
        'night-cream': []
    }

    const handleTabChange = (value) => {
        setActiveTab(value)
    }

    return (
        <section className="py-12 sm:py-16 lg:py-20 bg-white">
            <div className="max-w-7xl mx-auto">
                <div className="px-4 sm:px-6 lg:px-8">
                    <Heading title="Bestsellers" />
                </div>

                <Tabs
                    value={activeTab}
                    onValueChange={handleTabChange}
                    className="w-full">
                    {/* Desktop Tabs */}
                    <div className="hidden sm:flex justify-center mb-12 px-4 sm:px-6 lg:px-8">
                        <TabsList className="flex justify-center gap-4 bg-transparent border-0 p-0 mx-auto">
                            {categories.map((category) => (
                                <TabsTrigger
                                    key={category.id}
                                    value={category.id}
                                    className={cn(
                                        'rounded-lg px-6 py-2.5 text-base font-medium min-w-[140px]',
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
                    <div className="sm:hidden mb-8">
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
                            {products[category.id]?.length > 0 ? (
                                <Carousel
                                    opts={{
                                        align: 'start',
                                        dragFree: true
                                    }}
                                    className="w-full">
                                    <CarouselContent className="-ml-4 px-4 sm:px-6 lg:px-8">
                                        {products[category.id].map((product) => (
                                            <CarouselItem
                                                key={product.id}
                                                className="basis-[80%] sm:basis-1/2 md:basis-1/3 lg:basis-1/4 xl:basis-1/5 pl-4">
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
                                <div className="col-span-full text-center py-10 sm:py-20 text-gray-500">
                                    <p className="text-lg font-semibold">Coming Soon!</p>
                                    <p className="mt-1 text-sm">Exciting new products are on the way for our {category.label} collection.</p>
                                </div>
                            )}
                        </TabsContent>
                    ))}
                </Tabs>
            </div>
        </section>
    )
}

export default Bestsellers
