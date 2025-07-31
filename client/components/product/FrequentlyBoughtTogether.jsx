'use client'

import { Sparkles } from 'lucide-react'

import { ProductCard } from '../common/ProductCard'
import { Heading } from '../ui/heading'

const FrequentlyBoughtTogether = ({ products = [] }) => {
    return (
        <section className="py-16">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                {/* Section Header */}
                <Heading title="Frequently Brought Together" />
                {/* Products Grid */}
                {products.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                        {products.map((product) => (
                            <ProductCard
                                key={product.id}
                                product={product}
                            />
                        ))}
                    </div>
                ) : (
                    <div className="text-center py-12">
                        <p className="text-gray-500 text-lg">No frequently bought together products available.</p>
                    </div>
                )}
            </div>
        </section>
    )
}

export default FrequentlyBoughtTogether
