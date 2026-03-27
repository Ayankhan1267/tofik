'use client'
import { useRef, useEffect } from 'react'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'

const CONCERNS = [
    { value: 'acne', label: 'Acne & Breakouts', emoji: '🎯', description: 'Clear skin solutions', color: 'from-red-50 to-orange-50', border: 'hover:border-red-200', tag: 'bg-red-100 text-red-700' },
    { value: 'aging', label: 'Anti-Aging', emoji: '✨', description: 'Firm & youthful skin', color: 'from-purple-50 to-pink-50', border: 'hover:border-purple-200', tag: 'bg-purple-100 text-purple-700' },
    { value: 'dryness', label: 'Dryness & Hydration', emoji: '💧', description: 'Deep moisture barrier', color: 'from-blue-50 to-cyan-50', border: 'hover:border-blue-200', tag: 'bg-blue-100 text-blue-700' },
    { value: 'wrinkles', label: 'Wrinkles & Fine Lines', emoji: '🌸', description: 'Smooth & plump skin', color: 'from-pink-50 to-rose-50', border: 'hover:border-pink-200', tag: 'bg-pink-100 text-pink-700' },
    { value: 'dark-spots', label: 'Dark Spots & Pigmentation', emoji: '☀️', description: 'Even skin tone', color: 'from-amber-50 to-yellow-50', border: 'hover:border-amber-200', tag: 'bg-amber-100 text-amber-700' },
    { value: 'sun-protection', label: 'Sun Protection', emoji: '🛡️', description: 'UV defense & glow', color: 'from-teal-50 to-emerald-50', border: 'hover:border-teal-200', tag: 'bg-teal-100 text-teal-700' },
]

export default function ShopByConcern() {
    const sliderRef = useRef(null)

    useEffect(() => {
        const el = sliderRef.current
        if (!el) return
        const interval = setInterval(() => {
            if (el.scrollLeft + el.clientWidth >= el.scrollWidth - 10) {
                el.scrollTo({ left: 0, behavior: 'smooth' })
            } else {
                el.scrollBy({ left: el.clientWidth * 0.75, behavior: 'smooth' })
            }
        }, 2800)
        return () => clearInterval(interval)
    }, [])

    return (
        <section className="py-8 sm:py-16 bg-white">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                {/* Header */}
                <div className="text-center mb-6 sm:mb-10">
                    <span className="text-[#0197a6] font-semibold text-sm uppercase tracking-wider">Targeted Solutions</span>
                    <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mt-2 mb-3">
                        Shop by Skin Concern
                    </h2>
                    <p className="text-gray-500 max-w-md mx-auto text-sm">
                        Find the perfect formula for your specific skin needs — backed by ancient Indian ingredients
                    </p>
                </div>

                {/* Slider on mobile, grid on sm+ */}
                <div
                    ref={sliderRef}
                    className="flex sm:grid sm:grid-cols-3 gap-4 sm:gap-6 overflow-x-auto sm:overflow-visible scrollbar-hide snap-x snap-mandatory sm:snap-none pb-4 sm:pb-0 -mx-4 px-4 sm:mx-0 sm:px-0"
                >
                    {CONCERNS.map((concern) => (
                        <Link
                            key={concern.value}
                            href={`/products?skinConcerns=${concern.value}`}
                            className={`group relative bg-gradient-to-br ${concern.color} rounded-2xl p-5 sm:p-6 border-2 border-transparent ${concern.border} transition-all duration-300 hover:shadow-lg hover:-translate-y-1 overflow-hidden shrink-0 w-[72vw] sm:w-auto snap-start`}
                        >
                            {/* Background decoration */}
                            <div className="absolute top-0 right-0 w-20 h-20 opacity-5 text-8xl leading-none select-none pointer-events-none -mt-2 -mr-2">
                                {concern.emoji}
                            </div>

                            {/* Emoji */}
                            <div className="text-3xl sm:text-4xl mb-3 group-hover:scale-110 transition-transform duration-300 inline-block">
                                {concern.emoji}
                            </div>

                            {/* Content */}
                            <h3 className="font-bold text-gray-900 text-sm sm:text-base leading-tight mb-1">
                                {concern.label}
                            </h3>
                            <p className="text-gray-500 text-xs mb-4">{concern.description}</p>

                            {/* CTA */}
                            <div className="flex items-center gap-1 text-[#0197a6] font-semibold text-xs group-hover:gap-2 transition-all">
                                <span>Shop Now</span>
                                <ArrowRight className="w-3 h-3" />
                            </div>
                        </Link>
                    ))}
                </div>

                {/* View all */}
                <div className="text-center mt-10">
                    <Link href="/products" className="inline-flex items-center gap-2 bg-[#0197a6] text-white font-semibold px-8 py-3 rounded-full hover:bg-[#017d89] transition-all hover:shadow-lg hover:-translate-y-0.5">
                        Explore All Products
                        <ArrowRight className="w-4 h-4" />
                    </Link>
                </div>
            </div>
        </section>
    )
}
