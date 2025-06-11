'use client'

import { Sparkles } from 'lucide-react'

import { ProductCard } from '../common/ProductCard'

const FrequentlyBoughtTogether = () => {
    const newProducts = [
        {
            id: 9,
            name: 'Vitamin E Nourishing Night Cream',
            category: 'All Skins Type',
            image: '/images/new1.jpg',
            rating: 4.8,
            reviewCount: 89,
            price: 699,
            originalPrice: 899,
            discount: '22% OFF',
            sizes: ['100g', '80g', '50g'],
            defaultSize: '100g',
            isNew: true
        },
        {
            id: 10,
            name: 'Hyaluronic Acid Hydrating Serum',
            category: 'Dry & Sensitive Skin',
            image: '/images/new2.jpg',
            rating: 4.9,
            reviewCount: 124,
            price: 799,
            originalPrice: 999,
            discount: '20% OFF',
            sizes: ['100g', '80g', '50g'],
            defaultSize: '100g',
            isNew: true
        },
        {
            id: 11,
            name: 'Green Tea Antioxidant Face Mask',
            category: 'All Skins Type',
            image: '/images/new3.jpg',
            rating: 4.7,
            reviewCount: 67,
            price: 549,
            originalPrice: 699,
            discount: '21% OFF',
            sizes: ['100g', '80g', '50g'],
            defaultSize: '100g',
            isNew: true
        },
        {
            id: 12,
            name: 'Rosehip Oil Repair Serum',
            category: 'Mature Skin',
            image: '/images/new4.jpg',
            rating: 4.6,
            reviewCount: 156,
            price: 899,
            originalPrice: 1199,
            discount: '25% OFF',
            sizes: ['100g', '80g', '50g'],
            defaultSize: '100g',
            isNew: true
        }
    ]

    return (
        <section className="py-16">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                {/* Section Header */}
                <div className="text-center mb-12">
                    <div className="flex items-center justify-center gap-2 mb-4">
                        <h2 className="text-4xl font-semibold text-gray-900">Frequently Brought Together</h2>
                    </div>
                </div>

                {/* Products Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                    {newProducts.map((product) => (
                        <ProductCard
                            key={product.id}
                            product={product}
                        />
                    ))}
                </div>
            </div>
        </section>
    )
}

export default FrequentlyBoughtTogether
