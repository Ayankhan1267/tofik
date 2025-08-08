'use client'

import React from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { Carousel as UiCarousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from '@/components/ui/carousel'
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
    const [api, setApi] = React.useState()
    const [current, setCurrent] = React.useState(0)
    const [count, setCount] = React.useState(0)

    const plugin = React.useRef(Autoplay({ delay: 5000, stopOnInteraction: true, stopOnMouseEnter: true }))

    React.useEffect(() => {
        if (!api) {
            return
        }

        setCount(api.scrollSnapList().length)
        setCurrent(api.selectedScrollSnap() + 1)

        api.on('select', () => {
            setCurrent(api.selectedScrollSnap() + 1)
        })
    }, [api])

    const goToSlide = (index) => {
        api?.scrollTo(index)
    }

    return (
        <div className="relative w-full">
            <UiCarousel
                setApi={setApi}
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
                <CarouselPrevious className="absolute left-2 sm:left-4 md:left-8 top-1/2 transform -translate-y-1/2 bg-black/40 hover:bg-black/40 backdrop-blur-sm text-white p-2 sm:p-3 md:p-4 rounded-full transition-all duration-300 hover:scale-110 shadow-lg border border-white/20 z-20 h-auto w-auto" />
                <CarouselNext className="absolute right-2 sm:right-4 md:right-8 top-1/2 transform -translate-y-1/2 bg-black/40 hover:bg-black/40 backdrop-blur-sm text-white p-2 sm:p-3 md:p-4 rounded-full transition-all duration-300 hover:scale-110 shadow-lg border border-white/20 z-20 h-auto w-auto" />
            </UiCarousel>

            <div className="absolute bottom-4 sm:bottom-6 md:bottom-8 left-1/2 transform -translate-x-1/2 flex space-x-2 sm:space-x-3 z-20">
                {Array.from({ length: count }).map((_, index) => (
                    <button
                        key={index}
                        onClick={() => goToSlide(index)}
                        className={`w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full transition-all duration-300 shadow-lg ${
                            index === current - 1
                                ? 'bg-white scale-110 sm:scale-125 shadow-xl'
                                : 'bg-white/60 hover:bg-white/80 hover:scale-105 sm:hover:scale-110'
                        }`}
                        aria-label={`Go to slide ${index + 1}`}
                    />
                ))}
            </div>

            <div className="absolute bottom-0 left-0 w-full h-1 bg-black/20">
                <div
                    className="h-full bg-primary transition-all duration-500 ease-linear"
                    style={{ width: `${(current / count) * 100}%` }}
                />
            </div>
        </div>
    )
}

export default Carousel
