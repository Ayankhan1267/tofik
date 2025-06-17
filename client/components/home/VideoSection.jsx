'use client'

import { useState, useRef, useEffect } from 'react'
import { Play, ChevronLeft, ChevronRight, X, ShoppingCart } from 'lucide-react'
import { cn } from '@/lib/utils'
import Image from 'next/image'
import { Button } from '../ui/button'
import { Heading } from '../ui/heading'

const VideoSection = () => {
    const [currentSlide, setCurrentSlide] = useState(0)
    const [isVideoModalOpen, setIsVideoModalOpen] = useState(false)
    const [currentVideo, setCurrentVideo] = useState(null)
    const [isMobile, setIsMobile] = useState(false)
    const [isDragging, setIsDragging] = useState(false)
    const [startX, setStartX] = useState(0)
    const [translateX, setTranslateX] = useState(0)
    const sliderRef = useRef(null)

    useEffect(() => {
        const checkMobile = () => {
            setIsMobile(window.innerWidth < 768)
        }

        checkMobile()
        window.addEventListener('resize', checkMobile)
        return () => window.removeEventListener('resize', checkMobile)
    }, [])

    const sampleVideoUrl = 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4'

    const videoData = [
        {
            id: 1,
            title: 'Hydrating Face Serum',
            description: 'Deep hydration for glowing skin',
            thumbnail: '/images/video-placeholder.png',
            videoUrl: sampleVideoUrl,
            productId: 'hydrating-serum',
            person: {
                name: 'Sarah',
                image: '/images/person-1.jpg'
            }
        },
        {
            id: 2,
            title: 'Vitamin C Brightening Cream',
            description: 'Brighten and even skin tone',
            thumbnail: '/images/video-placeholder.png',
            videoUrl: sampleVideoUrl,
            productId: 'vitamin-c-cream',
            person: {
                name: 'Maya',
                image: '/images/person-2.jpg'
            }
        },
        {
            id: 3,
            title: 'Niacinamide Pore Refiner',
            description: 'Minimize pores and control oil',
            thumbnail: '/images/video-placeholder.png',
            videoUrl: sampleVideoUrl,
            productId: 'niacinamide-serum',
            person: {
                name: 'Lisa',
                image: '/images/person-3.jpg'
            }
        },
        {
            id: 4,
            title: 'Sunscreen SPF 50+',
            description: 'Ultimate UV protection',
            thumbnail: '/images/video-placeholder.png',
            videoUrl: sampleVideoUrl,
            productId: 'sunscreen-spf50',
            person: {
                name: 'Emma',
                image: '/images/person-4.jpg'
            }
        },
        {
            id: 5,
            title: 'Anti-Aging Night Cream',
            description: 'Rejuvenate while you sleep',
            thumbnail: '/images/video-placeholder.png',
            videoUrl: sampleVideoUrl,
            productId: 'night-cream',
            person: {
                name: 'Sophie',
                image: '/images/person-5.jpg'
            }
        }
    ]

    const nextSlide = () => {
        if (isMobile) {
            setCurrentSlide((prev) => (prev + 1) % videoData.length)
        } else {
            const maxSlides = Math.max(0, videoData.length - 3)
            setCurrentSlide((prev) => Math.min(prev + 1, maxSlides))
        }
    }

    const prevSlide = () => {
        if (isMobile) {
            setCurrentSlide((prev) => (prev - 1 + videoData.length) % videoData.length)
        } else {
            setCurrentSlide((prev) => Math.max(prev - 1, 0))
        }
    }

    const handleTouchStart = (e) => {
        if (!isMobile) return
        setIsDragging(true)
        setStartX(e.touches[0].clientX)
    }

    const handleTouchMove = (e) => {
        if (!isMobile || !isDragging) return
        const currentX = e.touches[0].clientX
        const diff = startX - currentX
        setTranslateX(diff)
    }

    const handleTouchEnd = (e) => {
        if (!isMobile || !isDragging) return
        setIsDragging(false)

        const threshold = 50
        if (Math.abs(translateX) > threshold) {
            if (translateX > 0) {
                nextSlide()
            } else {
                prevSlide()
            }
        }
        setTranslateX(0)
    }

    const openVideoModal = (video) => {
        setCurrentVideo(video)
        setIsVideoModalOpen(true)
        document.body.style.overflow = 'hidden'
    }

    const closeVideoModal = () => {
        setIsVideoModalOpen(false)
        setCurrentVideo(null)
        document.body.style.overflow = 'unset'
    }

    const handleBuyItem = (productId) => {}

    return (
        <>
            <section className="pt-16 pb-8 bg-white">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <Heading
                        title="Watch It. Love It"
                        className="mb-2"
                    />

                    <div className="relative">
                        <button
                            onClick={prevSlide}
                            className="hidden md:flex absolute left-0 top-1/2 -translate-y-1/2 z-20 w-12 h-12 lg:w-14 lg:h-14 bg-white/95 backdrop-blur-sm rounded-full shadow-xl hover:shadow-2xl transition-all duration-300 hover:scale-110 items-center justify-center group border border-gray-200">
                            <ChevronLeft className="w-5 h-5 lg:w-6 lg:h-6 text-gray-600 group-hover:text-primary transition-colors" />
                        </button>

                        <button
                            onClick={nextSlide}
                            className="hidden md:flex absolute right-0 top-1/2 -translate-y-1/2 z-20 w-12 h-12 lg:w-14 lg:h-14 bg-white/95 backdrop-blur-sm rounded-full shadow-xl hover:shadow-2xl transition-all duration-300 hover:scale-110 items-center justify-center group border border-gray-200">
                            <ChevronRight className="w-5 h-5 lg:w-6 lg:h-6 text-gray-600 group-hover:text-primary transition-colors" />
                        </button>

                        <div className="overflow-hidden md:mx-16 py-8">
                            <div
                                ref={sliderRef}
                                className="flex transition-transform duration-300 ease-out"
                                style={{
                                    transform: isMobile
                                        ? `translateX(calc(-${currentSlide * 100}% + ${translateX}px))`
                                        : `translateX(-${currentSlide * 33.333}%)`
                                }}
                                onTouchStart={handleTouchStart}
                                onTouchMove={handleTouchMove}
                                onTouchEnd={handleTouchEnd}>
                                {videoData.map((video, index) => (
                                    <div
                                        key={video.id}
                                        className={cn('flex-shrink-0 px-2', isMobile ? 'w-full' : 'w-1/3')}>
                                        <div className="relative w-full max-w-sm mx-auto">
                                            <div className="relative aspect-[3/4] rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300 hover:scale-105 cursor-pointer group">
                                                <div className="relative w-full h-full bg-gradient-to-br from-purple-200 to-pink-200">
                                                    <Image
                                                        src={video.thumbnail}
                                                        alt={video.title}
                                                        fill
                                                        className="object-cover"
                                                        quality={85}
                                                        onError={(e) => {
                                                            e.target.style.display = 'none'
                                                        }}
                                                    />
                                                </div>

                                                <button
                                                    onClick={() => openVideoModal(video)}
                                                    className="absolute inset-0 flex items-center justify-center group z-10">
                                                    <div className="w-16 h-16 border-4 border-white rounded-full flex items-center justify-center bg-white/20 backdrop-blur-sm transition-all duration-300 group-hover:scale-110 group-hover:bg-white/30 shadow-2xl cursor-pointer">
                                                        <Play
                                                            className="w-8 h-8 text-white ml-1"
                                                            fill="white"
                                                        />
                                                    </div>
                                                </button>

                                                <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent p-6">
                                                    <h3 className="text-white font-semibold text-base mb-1 line-clamp-2">{video.title}</h3>
                                                    <p className="text-white/80 text-sm mb-3 line-clamp-1">{video.description}</p>

                                                    <Button
                                                        onClick={(e) => {
                                                            e.stopPropagation()
                                                            handleBuyItem(video.productId)
                                                        }}
                                                        size="sm"
                                                        className="w-full h-10 text-sm font-semibold bg-primary hover:bg-primary/90">
                                                        <ShoppingCart className="w-4 h-4 mr-2" />
                                                        Buy This Item
                                                    </Button>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="flex justify-center mt-8 gap-2">
                            {(isMobile ? videoData : Array.from({ length: Math.max(1, videoData.length - 2) })).map((_, index) => (
                                <button
                                    key={index}
                                    onClick={() => setCurrentSlide(index)}
                                    className={cn(
                                        'w-3 h-3 rounded-full transition-all duration-300',
                                        currentSlide === index ? 'bg-primary scale-125 shadow-md' : 'bg-gray-300 hover:bg-gray-400 hover:scale-110'
                                    )}
                                />
                            ))}
                        </div>

                        {isMobile && (
                            <div className="text-center mt-4">
                                <p className="text-xs text-gray-500">Swipe to see more videos</p>
                            </div>
                        )}
                    </div>
                </div>
            </section>

            {isVideoModalOpen && currentVideo && (
                <div className="fixed inset-0 bg-black/95 backdrop-blur-md z-50 flex items-center justify-center p-4">
                    <div className="relative w-full max-w-4xl mx-auto">
                        <button
                            onClick={closeVideoModal}
                            className="absolute -top-4 -right-4 sm:top-4 sm:right-4 z-30 w-12 h-12 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center hover:bg-white/30 transition-all duration-200 group">
                            <X className="w-6 h-6 text-white group-hover:scale-110 transition-transform" />
                        </button>

                        <div className="relative aspect-video bg-black rounded-xl overflow-hidden shadow-2xl">
                            <video
                                className="w-full h-full object-cover"
                                controls
                                autoPlay
                                playsInline
                                poster="/images/video-poster.jpg">
                                <source
                                    src={currentVideo.videoUrl}
                                    type="video/mp4"
                                />
                                Your browser does not support the video tag.
                            </video>

                            <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/90 via-black/50 to-transparent p-8">
                                <h3 className="text-white font-bold text-2xl mb-3">{currentVideo.title}</h3>
                                <p className="text-white/90 mb-6 text-lg">{currentVideo.description}</p>
                                <Button
                                    onClick={() => handleBuyItem(currentVideo.productId)}
                                    className="bg-primary hover:bg-primary/90 text-white font-semibold py-3 px-8 rounded-xl transition-all duration-200 flex items-center gap-3 hover:scale-105 shadow-lg">
                                    <ShoppingCart className="w-5 h-5" />
                                    Buy This Product
                                </Button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </>
    )
}

export default VideoSection
