'use client'

import { useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import Image from 'next/image'
import { cn } from '@/lib/utils'

export const ProductImageCarousel = ({ images = [] }) => {
    const [currentImage, setCurrentImage] = useState(0)

    const nextImage = () => {
        setCurrentImage((prev) => (prev + 1) % images.length)
    }

    const prevImage = () => {
        setCurrentImage((prev) => (prev - 1 + images.length) % images.length)
    }

    const goToImage = (index) => {
        setCurrentImage(index)
    }

    const displayImages = images.length > 0 ? images : ['/images/product-img.png', '/images/product-img.png']

    return (
        <div className="space-y-4">
            <div className="relative aspect-square bg-gradient-to-br from-purple-100 to-purple-200 rounded-2xl overflow-hidden group">
                <div className="relative w-full h-full">
                    {currentImage < displayImages.length ? (
                        <Image
                            src={displayImages[currentImage]}
                            alt={`Product image ${currentImage + 1}`}
                            fill
                            quality={100}
                            className="object-cover"
                        />
                    ) : (
                        <div className="w-full h-full bg-gradient-to-br from-purple-200 to-purple-300 flex items-center justify-center">
                            <div className="text-center space-y-4">
                                <div className="w-32 h-32 bg-white rounded-2xl mx-auto flex items-center justify-center shadow-lg">
                                    <span className="text-4xl">🧴</span>
                                </div>
                                <p className="text-purple-600 font-medium">Product Image</p>
                            </div>
                        </div>
                    )}
                </div>

                {displayImages.length > 1 && (
                    <>
                        <button
                            onClick={prevImage}
                            className="absolute left-4 top-1/2 transform -translate-y-1/2 bg-white/80 hover:bg-white backdrop-blur-sm rounded-full p-3 shadow-lg transition-all duration-200 opacity-0 group-hover:opacity-100"
                            aria-label="Previous image">
                            <ChevronLeft className="w-5 h-5 text-gray-800" />
                        </button>

                        <button
                            onClick={nextImage}
                            className="absolute right-4 top-1/2 transform -translate-y-1/2 bg-white/80 hover:bg-white backdrop-blur-sm rounded-full p-3 shadow-lg transition-all duration-200 opacity-0 group-hover:opacity-100"
                            aria-label="Next image">
                            <ChevronRight className="w-5 h-5 text-gray-800" />
                        </button>
                    </>
                )}

                {displayImages.length > 1 && (
                    <div className="absolute bottom-4 left-4 bg-black/50 text-white px-3 py-1 rounded-full text-sm backdrop-blur-sm">
                        {currentImage + 1} / {displayImages.length}
                    </div>
                )}
            </div>

            {displayImages.length > 1 && (
                <div className="flex gap-3 justify-center">
                    {displayImages.map((image, index) => (
                        <button
                            key={index}
                            onClick={() => goToImage(index)}
                            className={cn(
                                'relative w-16 h-16 rounded-lg overflow-hidden border-2 transition-all duration-200',
                                currentImage === index ? 'border-primary ring-2 ring-primary/20' : 'border-gray-200 hover:border-gray-300'
                            )}>
                            <Image
                                src={image}
                                alt={`Product thumbnail ${index + 1}`}
                                fill
                                className="object-cover"
                            />
                            {currentImage !== index && <div className="absolute inset-0 bg-white/30" />}
                        </button>
                    ))}
                </div>
            )}
        </div>
    )
}
