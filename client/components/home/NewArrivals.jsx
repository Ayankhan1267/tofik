'use client'

import { ProductCard } from '../common/ProductCard'
import { Heading } from '../ui/heading'
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from '@/components/ui/carousel'

const NewArrivals = () => {
    const newProducts = [
        {
            id: 9,
            name: 'Vitamin E Nourishing Night Cream',
            category: 'All Skins Type',
            image: '/images/product-img.png',
            rating: 4.8,
            reviewCount: 89,
            price: 699,
            originalPrice: 899,
            discount: '22% OFF',
            sizes: ['50g', '30g'],
            defaultSize: '50g',
            isNew: true
        },
        {
            id: 10,
            name: 'Hyaluronic Acid Hydrating Serum',
            category: 'Dry & Sensitive Skin',
            image: '/images/product1.png',
            rating: 4.9,
            reviewCount: 124,
            price: 799,
            originalPrice: 999,
            discount: '20% OFF',
            sizes: ['30ml', '15ml'],
            defaultSize: '30ml',
            isNew: true
        },
        {
            id: 11,
            name: 'Green Tea Antioxidant Face Mask',
            category: 'Oily & Combination Skin',
            image: '/images/product2.png',
            rating: 4.7,
            reviewCount: 67,
            price: 549,
            originalPrice: 699,
            discount: '21% OFF',
            sizes: ['100g', '50g'],
            defaultSize: '100g',
            isNew: true
        },
        {
            id: 13,
            name: 'Rosehip Oil Repair Serum',
            category: 'Mature Skin',
            image: '/images/product-img.png',
            rating: 4.6,
            reviewCount: 156,
            price: 899,
            originalPrice: 1199,
            discount: '25% OFF',
            sizes: ['30ml'],
            defaultSize: '30ml',
            isNew: true
        },
        {
            id: 14,
            name: 'Rosehip Oil Repair Serum',
            category: 'Mature Skin',
            image: '/images/product-img.png',
            rating: 4.6,
            reviewCount: 156,
            price: 899,
            originalPrice: 1199,
            discount: '25% OFF',
            sizes: ['30ml'],
            defaultSize: '30ml',
            isNew: true
        },
        {
            id: 15,
            name: 'Rosehip Oil Repair Serum',
            category: 'Mature Skin',
            image: '/images/product-img.png',
            rating: 4.6,
            reviewCount: 156,
            price: 899,
            originalPrice: 1199,
            discount: '25% OFF',
            sizes: ['30ml'],
            defaultSize: '30ml',
            isNew: true
        }
    ]

    return (
        <section className="py-12 sm:py-16 lg:py-20 bg-white">
            <div className="max-w-7xl mx-auto">
                <div className="px-4 sm:px-6 lg:px-8 mb-8">
                    <Heading title="New Arrivals" />
                </div>

                <Carousel
                    opts={{
                        align: 'start',
                        dragFree: true
                    }}
                    className="w-full">
                    <CarouselContent className="-ml-4 px-4 sm:px-6 lg:px-8">
                        {newProducts.map((product) => (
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
            </div>
        </section>
    )
}

export default NewArrivals
