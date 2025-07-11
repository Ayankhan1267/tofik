'use client'

import { useRouter } from 'next/navigation'
import { ChevronUp } from 'lucide-react'
import Image from 'next/image'
import { Carousel, CarouselContent, CarouselItem } from '@/components/ui/carousel'

const headerCategoriesItems = [
    { name: 'Cleanser', image: '/images/product1.png' },
    { name: 'Face Toner', image: '/images/product2.png' },
    { name: 'Serum', image: '/images/product-img.png' },
    { name: 'Moisturiser', image: '/images/product1.png' },
    { name: 'Sunscreen', image: '/images/product2.png' },
    { name: 'Night cream', image: '/images/product-img.png' },
    { name: 'Body wash', image: '/images/product1.png' },
    { name: 'Soap', image: '/images/product2.png' }
]

const HeaderCategories = () => {
    const router = useRouter()

    return (
        <nav className="border-gray-100">
            {/* Mobile Carousel Navigation */}
            <div className="md:hidden py-4 px-4 sm:px-6">
                <Carousel
                    opts={{
                        align: 'start',
                        dragFree: true
                    }}
                    className="w-full">
                    <CarouselContent className="-ml-4">
                        {headerCategoriesItems.map((item, index) => (
                            <CarouselItem
                                key={index}
                                className="basis-[23%] pl-4 md:basis-1/4">
                                <button
                                    onClick={() => router.push(`/products?category=${item.name}`)}
                                    className="flex flex-col items-center gap-2 text-center w-full">
                                    <div className="w-20 h-20 rounded-full overflow-hidden border-2 border-primary/20">
                                        <Image
                                            src={item.image}
                                            alt={item.name}
                                            width={64}
                                            height={64}
                                            className="object-cover w-full h-full"
                                        />
                                    </div>
                                    <span className="text-xs font-medium text-gray-700">{item.name}</span>
                                </button>
                            </CarouselItem>
                        ))}
                    </CarouselContent>
                </Carousel>
            </div>

            {/* Desktop Navigation */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="hidden md:flex items-center justify-between space-x-8 py-4">
                    {headerCategoriesItems.map((item, index) => (
                        <button
                            key={index}
                            onClick={() => router.push(`/products?category=${item.name}`)}
                            className="text-gray-700 hover:text-teal-600 text-lg font-medium transition-colors duration-200 relative group flex items-center gap-2 cursor-pointer">
                            {item.name} <ChevronUp className="w-4 h-4 rotate-180 group-hover:rotate-0 transition-transform duration-200" />
                            <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-primary transition-all duration-200 group-hover:w-full"></span>
                        </button>
                    ))}
                </div>
            </div>
        </nav>
    )
}

export default HeaderCategories
