'use client'

import React, { useEffect } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { Carousel as UiCarousel, CarouselContent, CarouselItem } from '@/components/ui/carousel'
import Autoplay from 'embla-carousel-autoplay'
import { useActiveBanner } from '@/hooks/useBanners'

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
    const { data, isLoading, error } = useActiveBanner()


    if (isLoading) {
        return (
            <div className="min-h-[50vh] grid place-items-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-teal-600" />
            </div>
        )
    }

    if (!data || data.length === 0) {
        return <></>
    }

    return (
        <div className="relative w-full">
            <UiCarousel
                plugins={[plugin.current]}
                className="w-full"
                opts={{
                    loop: true
                }}>
                <CarouselContent>
                    {data.map((banner, index) => (
                        <CarouselItem key={banner._id}>
                            <Link href={banner.link.url} target={banner.link.target}>
                                <div className="relative w-full h-auto">
                                    <Image
                                        src={banner.image.url}
                                        alt={banner.image.altText}
                                        width={1920}
                                        height={1080}
                                        className="object-cover w-full h-auto "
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

