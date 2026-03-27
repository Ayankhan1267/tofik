'use client'

import { useRef, useEffect } from 'react'

const ingredients = [
    {
        emoji: '🫘',
        name: 'Masoor Dal',
        hindiName: 'मसूर दाल',
        englishName: 'Red Lentil',
        benefits: ['Brightening', 'Exfoliating', 'Tan Removal'],
        description:
            'Rich in vitamins and minerals, Masoor Dal gently exfoliates dead skin cells, fades tan, and reveals a brighter, more radiant complexion.',
        color: 'from-red-50 to-orange-50',
        accent: 'bg-red-100 text-red-700',
    },
    {
        emoji: '🌿',
        name: 'Moong Dal',
        hindiName: 'मूंग दाल',
        englishName: 'Green Gram',
        benefits: ['Anti-Aging', 'Skin Tightening', 'Collagen Boost'],
        description:
            'Packed with antioxidants and amino acids, Moong Dal stimulates collagen production, firms skin, and reduces the appearance of fine lines.',
        color: 'from-green-50 to-emerald-50',
        accent: 'bg-green-100 text-green-700',
    },
    {
        emoji: '🫘',
        name: 'Chana Dal',
        hindiName: 'चना दाल',
        englishName: 'Chickpea',
        benefits: ['Deep Cleansing', 'Oil Control', 'Natural Glow'],
        description:
            'A natural cleanser used for centuries, Chana Dal absorbs excess oil, unclogs pores, and imparts an unmistakable healthy glow.',
        color: 'from-yellow-50 to-amber-50',
        accent: 'bg-yellow-100 text-yellow-700',
    },
    {
        emoji: '🫙',
        name: 'Urad Dal',
        hindiName: 'उड़द दाल',
        englishName: 'Black Lentil',
        benefits: ['Hydrating', 'Dark Spot Reduction', 'Smoothing'],
        description:
            'Urad Dal is deeply hydrating and rich in folic acid. It helps reduce dark spots, even skin tone, and leaves skin supple and smooth.',
        color: 'from-slate-50 to-gray-50',
        accent: 'bg-slate-100 text-slate-700',
    },
    {
        emoji: '🌾',
        name: 'Rice',
        hindiName: 'चावल',
        englishName: 'Chawal',
        benefits: ['Brightening', 'Smoothing', 'Pore Minimizing'],
        description:
            'A beauty staple across Asia, rice brightens complexion, minimizes pores, and creates a smooth, luminous skin texture over time.',
        color: 'from-amber-50 to-yellow-50',
        accent: 'bg-amber-100 text-amber-700',
    },
    {
        emoji: '🌾',
        name: 'Oats',
        hindiName: 'जई',
        englishName: 'Jaai',
        benefits: ['Soothing', 'Anti-Inflammatory', 'Sensitive Skin'],
        description:
            "Oats are nature's most gentle calmer. They soothe irritated, sensitive skin, reduce redness, and restore the skin's natural balance.",
        color: 'from-orange-50 to-amber-50',
        accent: 'bg-orange-100 text-orange-700',
    },
    {
        emoji: '🌱',
        name: 'Barley',
        hindiName: 'जौ',
        englishName: 'Jau',
        benefits: ['Anti-Aging', 'Moisture Retention', 'Firming'],
        description:
            'Barley is rich in beta-glucan, a powerful humectant that locks in moisture, plumps skin, and fights signs of premature aging.',
        color: 'from-lime-50 to-green-50',
        accent: 'bg-lime-100 text-lime-700',
    },
    {
        emoji: '🌾',
        name: 'Wheat',
        hindiName: 'गेहूं',
        englishName: 'Gehun',
        benefits: ['Nourishing', 'Antioxidant', 'Cell Renewal'],
        description:
            'Wheat is a powerhouse of vitamins E and B, essential fatty acids, and antioxidants that nourish, repair, and renew skin at a cellular level.',
        color: 'from-yellow-50 to-lime-50',
        accent: 'bg-yellow-100 text-yellow-700',
    },
]

const sciencePoints = [
    {
        icon: '🔬',
        title: 'Science-Backed',
        description:
            'Modern science confirms what grandmothers knew for centuries. Clinical studies validate the remarkable efficacy of these traditional ingredients — from alpha-hydroxy acids in lentils to avenanthramides in oats.',
    },
    {
        icon: '🌿',
        title: '100% Natural',
        description:
            'No harsh chemicals, no parabens, no sulfates. Every Rabt Naturals formula is built around ingredients you can pronounce — the same ones your nani kept in her kitchen for glowing skin.',
    },
    {
        icon: '🇮🇳',
        title: 'Made for Indian Skin',
        description:
            'Formulated specifically for Indian skin types, tones, and concerns. Whether you battle humidity, pollution, or hyperpigmentation — our ancient grain blends are your perfect match.',
    },
]

const IngredientShowcase = () => {
    const ingredientSliderRef = useRef(null)
    const scienceSliderRef = useRef(null)

    useEffect(() => {
        const el = ingredientSliderRef.current
        if (!el) return
        const interval = setInterval(() => {
            if (el.scrollLeft + el.clientWidth >= el.scrollWidth - 10) {
                el.scrollTo({ left: 0, behavior: 'smooth' })
            } else {
                el.scrollBy({ left: el.clientWidth * 0.75, behavior: 'smooth' })
            }
        }, 2500)
        return () => clearInterval(interval)
    }, [])

    useEffect(() => {
        const el = scienceSliderRef.current
        if (!el) return
        const interval = setInterval(() => {
            if (el.scrollLeft + el.clientWidth >= el.scrollWidth - 10) {
                el.scrollTo({ left: 0, behavior: 'smooth' })
            } else {
                el.scrollBy({ left: el.clientWidth * 0.88, behavior: 'smooth' })
            }
        }, 3200)
        return () => clearInterval(interval)
    }, [])

    return (
        <section className="w-full overflow-hidden">
            {/* Hero Banner */}
            <div className="relative w-full bg-gradient-to-br from-amber-50 via-orange-50 to-white py-10 sm:py-16 px-4 sm:px-6 text-center">
                {/* Decorative background blobs */}
                <div className="pointer-events-none absolute inset-0 overflow-hidden">
                    <div className="absolute -top-10 -left-10 h-72 w-72 rounded-full bg-orange-100 opacity-40 blur-3xl" />
                    <div className="absolute -bottom-10 -right-10 h-72 w-72 rounded-full bg-amber-100 opacity-40 blur-3xl" />
                    <div className="absolute top-1/2 left-1/2 h-96 w-96 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#0197a6] opacity-5 blur-3xl" />
                </div>

                <div className="relative z-10 mx-auto max-w-4xl">
                    <span className="mb-5 inline-block rounded-full border border-[#0197a6] bg-white px-5 py-1.5 text-sm font-semibold tracking-widest text-[#0197a6] uppercase shadow-sm">
                        Rabt Naturals · Ancient Wisdom
                    </span>

                    <h2 className="mb-4 text-2xl font-extrabold leading-tight tracking-tight text-gray-900 sm:text-4xl md:text-5xl lg:text-6xl">
                        The Ancient Secret Behind{' '}
                        <span className="text-[#0197a6]">Beautiful Skin</span>
                    </h2>

                    <p className="mx-auto mb-6 max-w-2xl text-sm leading-relaxed text-gray-600 sm:text-lg md:text-xl">
                        Indian kitchens have always held the secret to glowing, healthy skin.
                        Generations of women swore by dals, grains, and pulses for their
                        radiant complexions — and now we&apos;ve bottled that timeless wisdom
                        for you.
                    </p>

                    <div className="flex flex-wrap justify-center gap-3 text-sm font-medium text-gray-500">
                        {['8 Sacred Grains', 'Zero Harsh Chemicals', 'Trusted for Centuries'].map(
                            (tag) => (
                                <span
                                    key={tag}
                                    className="flex items-center gap-1.5 rounded-full bg-white px-4 py-1.5 shadow-sm ring-1 ring-gray-100"
                                >
                                    <span className="h-1.5 w-1.5 rounded-full bg-orange-400" />
                                    {tag}
                                </span>
                            )
                        )}
                    </div>
                </div>
            </div>

            {/* Ingredient Cards — slider on mobile, grid on lg+ */}
            <div className="bg-gray-50 py-10 sm:py-16 px-4 sm:px-6">
                <div className="mx-auto max-w-7xl">
                    <div className="mb-8 text-center">
                        <h3 className="mb-3 text-2xl font-bold text-gray-900 sm:text-3xl md:text-4xl">
                            Meet Your{' '}
                            <span className="text-[#0197a6]">Skin Superfoods</span>
                        </h3>
                        <p className="mx-auto max-w-xl text-gray-500">
                            Each ingredient is carefully sourced and processed to preserve its
                            natural potency — straight from Indian fields to your skin.
                        </p>
                    </div>

                    <div
                        ref={ingredientSliderRef}
                        className="flex lg:grid lg:grid-cols-4 gap-4 sm:gap-6 overflow-x-auto lg:overflow-visible scrollbar-hide snap-x snap-mandatory lg:snap-none pb-4 lg:pb-0 -mx-4 px-4 lg:mx-0 lg:px-0"
                    >
                        {ingredients.map((ingredient) => (
                            <div
                                key={ingredient.name}
                                className="group relative flex flex-col overflow-hidden rounded-2xl bg-white shadow-md transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:border-[#0197a6] border-2 border-transparent shrink-0 w-[72vw] sm:w-[50vw] lg:w-auto snap-start"
                            >
                                <div
                                    className={`flex h-24 w-full items-center justify-center bg-gradient-to-br ${ingredient.color}`}
                                >
                                    <span className="text-5xl drop-shadow-sm transition-transform duration-300 group-hover:scale-110">
                                        {ingredient.emoji}
                                    </span>
                                </div>

                                <div className="absolute top-0 left-0 h-1 w-0 bg-[#0197a6] transition-all duration-300 group-hover:w-full rounded-t-2xl" />

                                <div className="flex flex-1 flex-col p-4">
                                    <div className="mb-3">
                                        <h4 className="text-base font-bold text-gray-900 leading-tight">
                                            {ingredient.name}
                                        </h4>
                                        <p className="text-xs text-gray-400 mt-0.5">
                                            {ingredient.hindiName} &middot; {ingredient.englishName}
                                        </p>
                                    </div>

                                    <div className="mb-3 flex flex-wrap gap-1.5">
                                        {ingredient.benefits.map((benefit) => (
                                            <span
                                                key={benefit}
                                                className={`rounded-full px-2 py-0.5 text-xs font-medium ${ingredient.accent}`}
                                            >
                                                {benefit}
                                            </span>
                                        ))}
                                    </div>

                                    <p className="mt-auto text-xs leading-relaxed text-gray-500">
                                        {ingredient.description}
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Why Ancient Grains Work — slider on mobile, grid on md+ */}
            <div className="bg-white py-10 sm:py-16 px-4 sm:px-6">
                <div className="mx-auto max-w-6xl">
                    <div className="mb-8 text-center">
                        <h3 className="mb-3 text-2xl font-bold text-gray-900 sm:text-3xl md:text-4xl">
                            Why Ancient Grains{' '}
                            <span className="text-[#0197a6]">Work</span>
                        </h3>
                        <p className="mx-auto max-w-xl text-gray-500">
                            The proof is in thousands of years of radiant skin — and now, in
                            the science lab too.
                        </p>
                    </div>

                    <div
                        ref={scienceSliderRef}
                        className="flex md:grid md:grid-cols-3 gap-8 overflow-x-auto md:overflow-visible scrollbar-hide snap-x snap-mandatory md:snap-none pb-4 md:pb-0 -mx-4 px-4 md:mx-0 md:px-0"
                    >
                        {sciencePoints.map((point) => (
                            <div
                                key={point.title}
                                className="group relative flex flex-col items-center rounded-3xl border border-gray-100 bg-gray-50 p-8 text-center transition-all duration-300 hover:border-[#0197a6] hover:bg-white hover:shadow-lg shrink-0 w-[82vw] sm:w-[65vw] md:w-auto snap-start"
                            >
                                <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-[#0197a6] to-teal-400 text-3xl shadow-md transition-transform duration-300 group-hover:scale-110">
                                    {point.icon}
                                </div>

                                <h4 className="mb-3 text-xl font-bold text-gray-900">
                                    {point.title}
                                </h4>

                                <p className="text-sm leading-relaxed text-gray-500">
                                    {point.description}
                                </p>

                                <div className="mt-6 h-1 w-12 rounded-full bg-orange-400 transition-all duration-300 group-hover:w-24" />
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* CTA Strip */}
            <div className="bg-[#0197a6] py-10 sm:py-14 px-4 sm:px-6">
                <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-6 text-center md:flex-row md:text-left">
                    <div>
                        <p className="mb-1 text-sm font-semibold uppercase tracking-widest text-teal-100">
                            Rabt Naturals
                        </p>
                        <h3 className="text-2xl font-extrabold text-white md:text-3xl lg:text-4xl">
                            Discover Skincare Rooted in Tradition
                        </h3>
                        <p className="mt-2 text-teal-100 md:text-base">
                            Handcrafted formulas. Ancient ingredients. Modern results.
                        </p>
                    </div>

                    <div className="flex shrink-0 flex-col gap-3 sm:flex-row">
                        <a
                            href="/products"
                            className="inline-flex items-center justify-center gap-2 rounded-full bg-white px-8 py-3.5 text-sm font-bold text-[#0197a6] shadow-lg transition-all duration-200 hover:bg-orange-50 hover:shadow-xl hover:-translate-y-0.5 active:translate-y-0"
                        >
                            Shop Now
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M17 8l4 4m0 0l-4 4m4-4H3" />
                            </svg>
                        </a>
                        <a
                            href="/ingredients"
                            className="inline-flex items-center justify-center gap-2 rounded-full border-2 border-white px-8 py-3.5 text-sm font-bold text-white transition-all duration-200 hover:bg-white hover:text-[#0197a6] hover:-translate-y-0.5 active:translate-y-0"
                        >
                            Learn More
                        </a>
                    </div>
                </div>
            </div>
        </section>
    )
}

export default IngredientShowcase
