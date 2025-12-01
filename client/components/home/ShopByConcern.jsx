'use client'

import Link from 'next/link'
import Image from 'next/image'

export default function ShopByConcern() {
    const concerns = [
        {
            value: 'acne',
            label: 'Acne',
            image: '/concerns/acne.jpg' // You'll need to add these images
        },
        {
            value: 'aging',
            label: 'Aging',
            image: '/concerns/aging.jpg'
        },
        {
            value: 'dryness',
            label: 'Dryness',
            image: '/concerns/dryness.jpg'
        },
        {
            value: '    ',
            label: 'Wrinkles',
            image: '/concerns/wrinkles.jpg'
        },
        {
            value: 'dark-spots',
            label: 'Dark Spots',
            image: '/concerns/dark-spots.jpg'
        },
        {
            value: 'sun-protection',
            label: 'Sun Protection',
            image: '/concerns/sun-protection.jpg'
        }
    ]

    return (
        <section className="py-6 sm:py-16  px-4 md:px-8 lg:px-16 bg-teal-50 ">
            {/* Header */}
            <div className="text-center mb-12">
                <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-2">
                    Shop by Concern
                </h2>
                <div className="h-1 w-20 bg-brand-teal-600 mx-auto mt-4"></div>
            </div>

            {/* Grid of Concerns - 3 columns on desktop, 1 on mobile */}
            <div className="max-w-6xl mx-auto">
                <div className="grid grid-cols-2 md:grid-cols-3 gap-8 md:gap-12">
                    {concerns.map((concern) => (
                        <Link
                            key={concern.value}
                            href={`/products?skinConcerns=${concern.value}`}
                            className="group flex flex-col items-center">
                            {/* Circular Image Container */}
                            <div className="relative w-26 sm:w-48 h-26 sm:h-48 md:w-56 md:h-56 mb-6 rounded-full overflow-hidden border-4 border-brand-teal-600 shadow-lg transition-transform duration-300 group-hover:scale-105 group-hover:border-brand-teal-700">
                                <Image
                                    src={concern.image}
                                    alt={concern.label}
                                    fill
                                    className="object-cover"
                                    priority={false}
                                />
                            </div>

                            {/* Label */}
                            <p className="text-lg md:text-xl font-semibold text-gray-900 text-center group-hover:text-brand-teal-600 transition-colors duration-200">
                                {concern.label}
                            </p>
                        </Link>
                    ))}
                </div>
            </div>
        </section>
    )
}