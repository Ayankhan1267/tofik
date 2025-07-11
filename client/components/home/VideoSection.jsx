'use client'

import { useState } from 'react'
import { Play, X, ShoppingCart } from 'lucide-react'
import Image from 'next/image'
import { Button } from '../ui/button'
import { Heading } from '../ui/heading'
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from '@/components/ui/carousel'
import useCartStore from '@/store/cartStore'
import { toast } from 'sonner'

const VideoSection = () => {
    const [isVideoModalOpen, setIsVideoModalOpen] = useState(false)
    const [currentVideo, setCurrentVideo] = useState(null)
    const addToCart = useCartStore((state) => state.addToCart)

    const sampleVideoUrl = 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4'

    const videoData = [
        {
            id: 1,
            title: 'Hydrating Face Serum',
            description: 'Deep hydration for glowing skin',
            thumbnail: '/images/video-placeholder.png',
            videoUrl: sampleVideoUrl,
            productId: 'hydrating-serum',
            price: 799,
            defaultSize: '30ml'
        },
        {
            id: 2,
            title: 'Vitamin C Brightening Cream',
            description: 'Brighten and even skin tone',
            thumbnail: '/images/video-placeholder.png',
            videoUrl: sampleVideoUrl,
            productId: 'vitamin-c-cream',
            price: 649,
            defaultSize: '50g'
        },
        {
            id: 3,
            title: 'Niacinamide Pore Refiner',
            description: 'Minimize pores and control oil',
            thumbnail: '/images/video-placeholder.png',
            videoUrl: sampleVideoUrl,
            productId: 'niacinamide-serum',
            price: 549,
            defaultSize: '30ml'
        },
        {
            id: 4,
            title: 'Sunscreen SPF 50+',
            description: 'Ultimate UV protection',
            thumbnail: '/images/video-placeholder.png',
            videoUrl: sampleVideoUrl,
            productId: 'sunscreen-spf50',
            price: 499,
            defaultSize: '100g'
        },
        {
            id: 5,
            title: 'Anti-Aging Night Cream',
            description: 'Rejuvenate while you sleep',
            thumbnail: '/images/video-placeholder.png',
            videoUrl: sampleVideoUrl,
            productId: 'night-cream',
            price: 899,
            defaultSize: '50g'
        },
        {
            id: 6,
            title: 'Gentle Foaming Cleanser',
            description: 'For a fresh, clean face',
            thumbnail: '/images/video-placeholder.png',
            videoUrl: sampleVideoUrl,
            productId: 'foaming-cleanser',
            price: 399,
            defaultSize: '150ml'
        }
    ]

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

    const handleBuyItem = (video) => {
        const product = {
            id: video.productId,
            name: video.title,
            price: video.price,
            image: video.thumbnail,
            selectedSize: video.defaultSize
        }
        addToCart(product)
        toast.success(`${product.name} has been added to your cart.`)
    }

    const VideoCard = ({ video, onPlayClick, onBuyClick }) => (
        <div className="group relative aspect-[9/16] cursor-pointer overflow-hidden rounded-2xl shadow-lg transition-all duration-300 hover:shadow-xl hover:scale-[1.02]">
            <Image
                src={video.thumbnail}
                alt={video.title}
                fill
                className="object-cover transition-transform duration-500 group-hover:scale-110"
                quality={85}
            />

            <div
                onClick={() => onPlayClick(video)}
                className="absolute inset-0 z-20 flex items-center justify-center">
                <div className="flex h-16 w-16 items-center justify-center rounded-full border-2 border-white/80 bg-white/20 backdrop-blur-sm shadow-2xl transition-all duration-300 opacity-0 group-hover:opacity-100 group-hover:scale-110">
                    <Play
                        className="ml-1 h-8 w-8 text-white"
                        fill="currentColor"
                    />
                </div>
            </div>

            <div className="absolute inset-x-0 bottom-0 z-10 p-4">
                <div className="absolute inset-x-0 bottom-0 h-48 bg-gradient-to-t from-black/80 to-transparent -z-10" />

                <div className="transition-transform duration-300 group-hover:-translate-y-2">
                    <h3 className="text-lg font-bold leading-tight text-white line-clamp-2 drop-shadow-md">{video.title}</h3>
                    <p className="mt-1 mb-4 text-sm text-white/80 line-clamp-1 drop-shadow-sm">{video.description}</p>
                </div>

                <Button
                    onClick={(e) => {
                        e.stopPropagation()
                        onBuyClick(video)
                    }}
                    size="lg"
                    className="h-11 w-full text-base font-semibold bg-primary hover:bg-primary/90 rounded-xl shadow-lg transition-all duration-300 group-hover:scale-105">
                    <ShoppingCart className="mr-2 h-5 w-5" />
                    Buy This Item
                </Button>
            </div>
        </div>
    )

    return (
        <>
            <section className="py-12 sm:py-16 lg:py-20 bg-white">
                <div className="max-w-7xl mx-auto">
                    <div className="px-4 sm:px-6 lg:px-8">
                        <Heading
                            title="Watch it. Love it."
                            className="mb-8"
                        />
                    </div>

                    <Carousel
                        opts={{
                            align: 'start',
                            loop: true
                        }}
                        className="w-full">
                        <CarouselContent className="-ml-4 px-4 sm:px-6 lg:px-8">
                            {videoData.map((video) => (
                                <CarouselItem
                                    key={video.id}
                                    className="pl-4 basis-[80%] sm:basis-[60%] md:basis-[45%] lg:basis-1/3 xl:basis-1/4">
                                    <VideoCard
                                        video={video}
                                        onPlayClick={openVideoModal}
                                        onBuyClick={handleBuyItem}
                                    />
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

            {isVideoModalOpen && currentVideo && (
                <div className="fixed inset-0 bg-black/90 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
                    <div className="relative w-full max-w-2xl mx-auto">
                        <button
                            onClick={closeVideoModal}
                            className="absolute -top-12 right-0 z-30 w-10 h-10 bg-white/20 rounded-full flex items-center justify-center hover:bg-white/30 transition-all duration-200 group">
                            <X className="w-5 h-5 text-white" />
                        </button>
                        <div className="relative aspect-video bg-black rounded-lg overflow-hidden shadow-2xl">
                            <video
                                className="w-full h-full object-contain"
                                controls
                                autoPlay
                                playsInline
                                poster={currentVideo.thumbnail}>
                                <source
                                    src={currentVideo.videoUrl}
                                    type="video/mp4"
                                />
                                Your browser does not support the video tag.
                            </video>
                        </div>
                        <div className="mt-4 text-center">
                            <h3 className="text-white font-bold text-xl mb-2">{currentVideo.title}</h3>
                            <p className="text-white/80 mb-4">{currentVideo.description}</p>
                            <Button
                                onClick={() => handleBuyItem(currentVideo)}
                                className="bg-primary hover:bg-primary/90 text-white font-semibold py-3 px-6 rounded-lg transition-all duration-200 hover:scale-105 shadow-lg">
                                <ShoppingCart className="w-5 h-5 mr-2" />
                                Buy This Product
                            </Button>
                        </div>
                    </div>
                </div>
            )}
        </>
    )
}

export default VideoSection
