'use client'

import { useState, useEffect } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import Image from 'next/image'

const Carousel = () => {
    const [currentSlide, setCurrentSlide] = useState(0)
    const [isAutoPlaying, setIsAutoPlaying] = useState(true)

    const slides = [
        {
            id: 1,
            link: '/products',
            image: '/images/carousel1.png',
            alt: 'Discover Your Natural Glow'
        },
        {
            id: 2,
            link: '/products',
            image: '/images/carousel1.png',
            alt: 'Pure. Natural. Effective.'
        }
    ]

    const nextSlide = () => {
        setCurrentSlide((prev) => (prev + 1) % slides.length)
    }

    const prevSlide = () => {
        setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length)
    }

    const goToSlide = (index) => {
        setCurrentSlide(index)
    }

    // Auto-play functionality
    useEffect(() => {
        if (!isAutoPlaying) return

        const interval = setInterval(() => {
            nextSlide()
        }, 5000)

        return () => clearInterval(interval)
    }, [currentSlide, isAutoPlaying])

    const handleMouseEnter = () => setIsAutoPlaying(false)
    const handleMouseLeave = () => setIsAutoPlaying(true)

    return (
        <div
            className="relative w-full overflow-hidden bg-gray-100"
            onMouseEnter={handleMouseEnter}
            onMouseLeave={handleMouseLeave}>
            {/* Slides Container */}
            <div
                className="flex transition-transform duration-700 ease-in-out"
                style={{ transform: `translateX(-${currentSlide * 100}%)` }}>
                {slides.map((slide, index) => (
                    <div
                        key={slide.id}
                        className="min-w-full relative">
                        {/* Mobile and Desktop Responsive Container */}
                        <div className="relative w-full min-h-[60vh] sm:min-h-[70vh] md:min-h-[80vh] lg:h-auto">
                            
                            {/* Actual Image */}
                            <Image
                                src={slide.image}
                                alt={slide.alt}
                                fill
                                className="object-cover"
                                priority={index === 0}
                                sizes="100vw"
                                onError={(e) => {
                                    console.log('Image failed to load:', slide.image);
                                }}
                            />
                            
                            {/* Mobile Overlay for better readability */}
                            <div className="absolute inset-0 bg-black/10 lg:bg-transparent" />
                        </div>
                    </div>
                ))}
            </div>

            {/* Navigation Arrows */}
            <button
                onClick={prevSlide}
                className="absolute left-2 sm:left-4 md:left-8 top-1/2 transform -translate-y-1/2 bg-black/40 hover:bg-black/70 backdrop-blur-sm text-white p-2 sm:p-3 md:p-4 rounded-full transition-all duration-300 hover:scale-110 shadow-lg border border-white/20 z-20"
                aria-label="Previous slide">
                <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5 md:w-6 md:h-6" />
            </button>

            <button
                onClick={nextSlide}
                className="absolute right-2 sm:right-4 md:right-8 top-1/2 transform -translate-y-1/2 bg-black/40 hover:bg-black/70 backdrop-blur-sm text-white p-2 sm:p-3 md:p-4 rounded-full transition-all duration-300 hover:scale-110 shadow-lg border border-white/20 z-20"
                aria-label="Next slide">
                <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5 md:w-6 md:h-6" />
            </button>

            {/* Slide Indicators */}
            <div className="absolute bottom-4 sm:bottom-6 md:bottom-8 left-1/2 transform -translate-x-1/2 flex space-x-2 sm:space-x-3 z-20">
                {slides.map((_, index) => (
                    <button
                        key={index}
                        onClick={() => goToSlide(index)}
                        className={`w-2.5 h-2.5 sm:w-3 sm:h-3 md:w-4 md:h-4 rounded-full transition-all duration-300 shadow-lg ${
                            index === currentSlide 
                                ? 'bg-white scale-110 sm:scale-125 shadow-xl' 
                                : 'bg-white/60 hover:bg-white/80 hover:scale-105 sm:hover:scale-110'
                        }`}
                        aria-label={`Go to slide ${index + 1}`}
                    />
                ))}
            </div>

            {/* Progress Bar */}
            <div className="absolute bottom-0 left-0 w-full h-1 bg-black/20">
                <div
                    className="h-full bg-primary transition-all duration-700 ease-in-out"
                    style={{ width: `${((currentSlide + 1) / slides.length) * 100}%` }}
                />
            </div>
        </div>
    )
}

export default Carousel
