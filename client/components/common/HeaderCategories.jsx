'use client'

import { useRouter } from 'next/navigation'
import { ChevronUp } from 'lucide-react'
import Image from 'next/image'
import { Carousel, CarouselContent, CarouselItem } from '@/components/ui/carousel'

const headerCategoriesItems = [
    { name: 'Cleanser', id: 'cleanser', image: '/images/clenser-cat.jpg' },
    { name: 'Serum', id: 'serum', image: '/images/serum-cat.jpg' },
    { name: 'Moisturiser', id: 'moisturiser', image: '/images/moisturizer-cat.jpg' },
    { name: 'Sunscreen', id: 'sunscreen', image: '/images/sunscreen-cat.jpg' },
    { name: 'Under Eye Cream', id: 'under-eye-cream', image: '/images/under-eye-cat.jpg' }
]

const HeaderCategories = () => {
    const router = useRouter()

    return (
        <nav className="border-gray-100">
            {/* Mobile Carousel Navigation */}
            <div className="md:hidden py-2 sm:py-4 px-1 sm:px-6">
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
                                className={`basis-[20%] md:basis-1/4 ${index === 0 ? 'pl-6' : 'pl-2'}`}>
                                <button
                                    onClick={() => router.push(`/products?category=${item.id}`)}
                                    className="flex flex-col items-center gap-2 text-center w-full">
                                    <div className="w-20 max-sm:w-16 h-20 max-sm:h-16 rounded-full overflow-hidden border-2 border-primary/20">
                                        <Image
                                            src={item.image}
                                            alt={item.name}
                                            width={64}
                                            height={64}
                                            className="object-cover w-full h-full"
                                        />
                                    </div>
                                    <span className={`text-xs font-medium text-gray-700 ${index === 4 ? 'w-fit truncate max-w-18': ""} `}>{item.name}</span>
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
                            onClick={() => router.push(`/products?category=${item.id}`)}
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
