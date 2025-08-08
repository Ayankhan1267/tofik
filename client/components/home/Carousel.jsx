'use client'

import React from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { Carousel as UiCarousel, CarouselContent, CarouselItem } from '@/components/ui/carousel'
import Autoplay from 'embla-carousel-autoplay'

const slides = [
    {
        id: 1,
        link: '/products',
        image: '/images/desktop-banner-1.jpg',
        mobileImage: '/images/mobile-banner-1.jpg',
        alt: 'Discover Your Natural Glow',
        width: 1920,
        height: 1080
    },
    {
        id: 2,
        link: '/products',
        image: '/images/desktop-banner-2.jpg',
        mobileImage: '/images/mobile-banner-2.jpg',
        alt: 'Pure. Natural. Effective.',
        width: 1920,
        height: 1080
    }
]

const Carousel = () => {
    const plugin = React.useRef(Autoplay({ delay: 5000, stopOnInteraction: true, stopOnMouseEnter: true }))

    return (
        <div className="relative w-full">
            <UiCarousel
                plugins={[plugin.current]}
                className="w-full"
                opts={{
                    loop: true
                }}>
                <CarouselContent>
                    {slides.map((slide, index) => (
                        <CarouselItem key={slide.id}>
                            <Link href={slide.link}>
                                <div className="relative w-full h-auto sm:hidden">
                                    <Image
                                        src={slide.mobileImage}
                                        alt={slide.alt}
                                        width={slide.width}
                                        height={slide.height}
                                        className="object-cover w-full h-auto"
                                        priority={index === 0}
                                        sizes="100vw"
                                    />
                                </div>
                                <div className="hidden sm:block">
                                    <Image
                                        src={slide.image}
                                        alt={slide.alt}
                                        width={slide.width}
                                        height={slide.height}
                                        className="object-cover w-full h-auto"
                                        priority={index === 0}
                                        sizes="100vw"
                                    />
                                </div>
                            </Link>
                        </CarouselItem>
                    ))}
                </CarouselContent>
            </UiCarousel>
        </div>
    )
}

export default Carousel

