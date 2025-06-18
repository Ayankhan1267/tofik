'use client'

import { ProductCard } from '@/components/common/ProductCard'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useState, useRef } from 'react'

const SkinProfilePage = () => {
    const scrollContainerRef = useRef(null)
    const [canScrollLeft, setCanScrollLeft] = useState(false)
    const [canScrollRight, setCanScrollRight] = useState(true)

    // Sample skin profile data
    const skinDetails = [
        { label: 'Skin Type', value: 'Oily' },
        { label: 'Skin Concerns', value: 'Acne' },
        { label: 'Current Skincare', value: 'No' },
        { label: 'Allergies', value: 'no' },
        { label: 'Skin Goals', value: 'Oil control' },
        { label: 'Diet', value: 'Veg' },
        { label: 'Water Intake', value: '3L/day' },
        { label: 'Stress Level', value: 'Med' },
        { label: 'Junk Food intake', value: '4 / week' },
        { label: 'Sugar intake', value: 'High' },
        { label: 'Climate', value: 'Humidity' }
    ]

    const recommendedProducts = [
        {
            id: 1,
            name: 'Bella Sunscreen Lotion SPF 50+',
            category: 'oily',
            price: 499,
            originalPrice: 999,
            discount: '50% off',
            rating: 4.8,
            reviewCount: 179,
            image: '/images/product1.png',
            bestseller: true,
            sizes: ['100g', '60g', '50g'],
            defaultSize: '100g'
        },
        {
            id: 2,
            name: 'Phyto-Retinol Advanced Clinical Cream',
            category: 'All Skin Type',
            price: 499,
            originalPrice: 999,
            discount: '50% off',
            rating: 4.5,
            reviewCount: 176,
            image: '/images/product2.png',
            bestseller: true,
            sizes: ['80g', '50g', '30g'],
            defaultSize: '80g'
        },
        {
            id: 3,
            name: 'Bella Sunscreen Lotion SPF 50+',
            category: 'oily',
            price: 499,
            originalPrice: 999,
            discount: '50% off',
            rating: 4.8,
            reviewCount: 179,
            image: '/images/product1.png',
            bestseller: true,
            sizes: ['100g', '60g', '50g'],
            defaultSize: '100g'
        },
        {
            id: 4,
            name: 'Advanced Night Serum',
            category: 'all',
            price: 699,
            originalPrice: 1299,
            discount: '46% off',
            rating: 4.6,
            reviewCount: 234,
            image: '/images/product1.png',
            bestseller: false,
            new: true,
            sizes: ['30ml', '50ml'],
            defaultSize: '30ml'
        }
    ]

    const scrollLeft = () => {
        if (scrollContainerRef.current) {
            scrollContainerRef.current.scrollBy({ left: -300, behavior: 'smooth' })
        }
    }

    const scrollRight = () => {
        if (scrollContainerRef.current) {
            scrollContainerRef.current.scrollBy({ left: 300, behavior: 'smooth' })
        }
    }

    const handleScroll = () => {
        if (scrollContainerRef.current) {
            const { scrollLeft, scrollWidth, clientWidth } = scrollContainerRef.current
            setCanScrollLeft(scrollLeft > 0)
            setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 1)
        }
    }

    return (
        <div>
            {/* Header */}
            <div className="bg-[#D4F2F4] px-6 py-4 border-b border-gray-200">
                <h1 className="text-xl font-semibold text-gray-900">Skin Profile</h1>
            </div>

            {/* Content */}
            <div className="p-6">
                <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
                    {/* Skin Details */}
                    <div className="lg:col-span-2">
                        <div className="border border-teal-100 bg-[#D4F2F4] rounded-lg">
                            <h2 className="text-lg font-medium text-gray-900 p-6">Skin Details</h2>
                            <div className="space-y-3 bg-white py-6 rounded-b-lg">
                                {skinDetails.map((detail, index) => (
                                    <div
                                        key={index}
                                        className="flex justify-between items-center py-1.5 border-b border-teal-100 last:border-b-0 px-4">
                                        <span className="text-sm text-gray-700 font-medium">{detail.label} :</span>
                                        <span className="text-sm font-semibold text-gray-900">{detail.value}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Recommended Products */}
                    <div className="lg:col-span-3">
                        <div className="border border-teal-100 bg-[#D4F2F4] rounded-lg">
                            <h2 className="text-lg font-medium text-gray-900 p-6">Recommended Products</h2>
                            <div className="bg-white py-6 rounded-b-lg relative">
                                {/* Carousel Navigation */}
                                <div className="flex items-center justify-between mb-4 px-4">
                                    <div className="flex space-x-2">
                                        <button
                                            onClick={scrollLeft}
                                            disabled={!canScrollLeft}
                                            className={`p-2 rounded-full border transition-colors ${
                                                canScrollLeft
                                                    ? 'border-primary text-primary hover:bg-primary hover:text-white'
                                                    : 'border-gray-300 text-gray-400 cursor-not-allowed'
                                            }`}>
                                            <ChevronLeft className="h-4 w-4" />
                                        </button>
                                        <button
                                            onClick={scrollRight}
                                            disabled={!canScrollRight}
                                            className={`p-2 rounded-full border transition-colors ${
                                                canScrollRight
                                                    ? 'border-primary text-primary hover:bg-primary hover:text-white'
                                                    : 'border-gray-300 text-gray-400 cursor-not-allowed'
                                            }`}>
                                            <ChevronRight className="h-4 w-4" />
                                        </button>
                                    </div>
                                </div>

                                {/* Products Carousel */}
                                <div
                                    ref={scrollContainerRef}
                                    onScroll={handleScroll}
                                    className="flex overflow-x-auto gap-4 px-4 pb-2 scrollbar-hide scroll-smooth"
                                    style={{
                                        scrollbarWidth: 'none',
                                        msOverflowStyle: 'none',
                                        WebkitScrollbar: { display: 'none' }
                                    }}>
                                    {recommendedProducts.map((product) => (
                                        <div
                                            key={product.id}
                                            className="flex-none w-80">
                                            <ProductCard product={product} />
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default SkinProfilePage
