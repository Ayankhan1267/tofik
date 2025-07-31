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
                <div className="hidden md:flex items-center justify-center space-x-6 py-6">
                    {headerCategoriesItems.map((item, index) => (
                        <button
                            key={index}
                            onClick={() => router.push(`/products?category=${item.name}`)}
                            className="flex flex-col items-center gap-3 text-center group cursor-pointer transition-all duration-200 hover:scale-105">
                            <div className="w-24 h-24 rounded-full overflow-hidden border-2 border-primary/20 group-hover:border-primary/40 transition-colors duration-200 shadow-sm group-hover:shadow-md">
                                <Image
                                    src={item.image}
                                    alt={item.name}
                                    width={96}
                                    height={96}
                                    className="object-cover w-full h-full group-hover:scale-110 transition-transform duration-200"
                                />
                            </div>
                            <span className="text-base font-medium text-gray-700 group-hover:text-primary transition-colors duration-200">
                                {item.name}
                            </span>
                        </button>
                    ))}
                </div>
            </div>
        </nav>
    )
}

export default HeaderCategories

