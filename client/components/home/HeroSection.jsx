'use client'
import Link from 'next/link'
import { ArrowRight, Sparkles, Shield, Leaf } from 'lucide-react'

const BADGES = [
    { icon: Leaf, text: '100% Natural' },
    { icon: Shield, text: 'Clinically Tested' },
    { icon: Sparkles, text: 'No Harmful Chemicals' },
]

const PILLS = [
    { label: 'Masoor Dal', emoji: '🫘' },
    { label: 'Moong Dal', emoji: '🌿' },
    { label: 'Chana Dal', emoji: '🫘' },
    { label: 'Oats', emoji: '🌾' },
    { label: 'Rice', emoji: '🍚' },
    { label: 'Urad Dal', emoji: '🫙' },
]

export default function HeroSection() {
    return (
        <section className="relative bg-gradient-to-br from-[#f0fafb] via-white to-amber-50 overflow-hidden">
            {/* Background blobs */}
            <div className="absolute inset-0 pointer-events-none overflow-hidden">
                <div className="absolute -top-20 -right-20 w-96 h-96 bg-[#0197a6]/5 rounded-full blur-3xl" />
                <div className="absolute -bottom-20 -left-20 w-80 h-80 bg-amber-100/40 rounded-full blur-3xl" />
            </div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-10 lg:py-16 relative">

                {/* ── MOBILE LAYOUT (< lg) ─────────────────────── */}
                <div className="lg:hidden">
                    {/* Top row: text left, circle right */}
                    <div className="flex items-start justify-between gap-3 mb-3">
                        {/* Left: tag + headline */}
                        <div className="flex-1 min-w-0">
                            <div className="inline-flex items-center gap-1.5 bg-[#0197a6]/10 text-[#0197a6] text-[11px] font-semibold px-3 py-1 rounded-full mb-2">
                                <Sparkles className="w-3 h-3 shrink-0" />
                                Ancient Wisdom · Modern Science
                            </div>
                            <h1 className="text-xl font-bold text-gray-900 leading-snug">
                                Skincare
                                <span className="text-[#0197a6]"> Rooted in</span>
                                <br />
                                Indian Tradition
                            </h1>
                        </div>

                        {/* Right: circle */}
                        <div className="w-20 h-20 bg-gradient-to-br from-[#0197a6] to-[#017d89] rounded-full flex flex-col items-center justify-center text-white shadow-xl shadow-[#0197a6]/25 shrink-0">
                            <span className="text-2xl leading-none">🌿</span>
                            <span className="font-bold text-[10px] mt-0.5">Rabt</span>
                            <span className="text-[9px] text-white/80">Naturals</span>
                        </div>
                    </div>

                    {/* Subtitle */}
                    <p className="text-gray-500 text-xs leading-relaxed mb-3">
                        Harnessing <strong className="text-gray-700">masoor, moong, chana, oats</strong> and ancient Indian grains for glowing skin.
                    </p>

                    {/* CTA buttons */}
                    <div className="flex gap-2 mb-3">
                        <Link href="/products" className="flex-1 inline-flex items-center justify-center gap-1.5 bg-[#0197a6] text-white font-bold px-4 py-2.5 rounded-full text-sm">
                            Shop Now
                            <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                        <Link href="/skin-analysis" className="flex-1 inline-flex items-center justify-center border-2 border-[#0197a6] text-[#0197a6] font-bold px-4 py-2.5 rounded-full text-sm">
                            Free Analysis
                        </Link>
                    </div>

                    {/* Trust badges — horizontal scroll */}
                    <div className="flex gap-2 overflow-x-auto scrollbar-hide pb-1 mb-3">
                        {BADGES.map(({ icon: Icon, text }) => (
                            <div key={text} className="shrink-0 flex items-center gap-1.5 bg-white border border-gray-200 rounded-full px-3 py-1.5 text-[11px] text-gray-600 shadow-sm">
                                <Icon className="w-3 h-3 text-[#0197a6]" />
                                {text}
                            </div>
                        ))}
                    </div>

                    {/* Ingredient pills — horizontal scroll */}
                    <div className="flex gap-2 overflow-x-auto scrollbar-hide pb-1">
                        {PILLS.map(({ label, emoji }) => (
                            <div key={label} className="shrink-0 bg-white rounded-full px-3 py-1.5 shadow-sm border border-gray-100 flex items-center gap-1 text-[11px] font-semibold text-gray-600">
                                <span>{emoji}</span>
                                {label}
                            </div>
                        ))}
                    </div>
                </div>

                {/* ── DESKTOP LAYOUT (lg+) ─────────────────────── */}
                <div className="hidden lg:grid lg:grid-cols-2 gap-12 items-center">
                    {/* Left Content */}
                    <div className="text-left">
                        <div className="inline-flex items-center gap-2 bg-[#0197a6]/10 text-[#0197a6] text-sm font-semibold px-4 py-2 rounded-full mb-6">
                            <Sparkles className="w-4 h-4" />
                            Ancient Wisdom · Modern Science
                        </div>
                        <h1 className="text-5xl lg:text-6xl font-bold text-gray-900 leading-tight mb-6">
                            Skincare
                            <span className="text-[#0197a6]"> Rooted in</span>
                            <br />
                            Indian Tradition
                        </h1>
                        <p className="text-gray-600 text-lg leading-relaxed mb-8 max-w-lg">
                            Harnessing the power of <strong>masoor, moong, chana, oats</strong> and traditional Indian grains — skincare your dadi would approve of.
                        </p>
                        <div className="flex gap-3 mb-10">
                            <Link href="/products" className="inline-flex items-center gap-2 bg-[#0197a6] text-white font-bold px-8 py-4 rounded-full hover:bg-[#017d89] transition-all hover:shadow-xl hover:-translate-y-0.5 text-base">
                                Shop Now
                                <ArrowRight className="w-5 h-5" />
                            </Link>
                            <Link href="/skin-analysis" className="inline-flex items-center gap-2 border-2 border-[#0197a6] text-[#0197a6] font-bold px-8 py-4 rounded-full hover:bg-[#0197a6]/5 transition-all text-base">
                                Free Skin Analysis
                            </Link>
                        </div>
                        <div className="flex flex-wrap gap-3">
                            {BADGES.map(({ icon: Icon, text }) => (
                                <div key={text} className="flex items-center gap-2 bg-white border border-gray-200 rounded-full px-4 py-2 text-sm text-gray-600 shadow-sm">
                                    <Icon className="w-4 h-4 text-[#0197a6]" />
                                    {text}
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Right: circle + floating pills */}
                    <div className="flex items-center justify-center">
                        <div className="relative w-full max-w-md">
                            <div className="w-52 h-52 bg-gradient-to-br from-[#0197a6] to-[#017d89] rounded-full mx-auto flex flex-col items-center justify-center text-white shadow-2xl shadow-[#0197a6]/30">
                                <span className="text-5xl mb-2">🌿</span>
                                <span className="font-bold text-lg">Rabt</span>
                                <span className="text-sm text-white/80">Naturals</span>
                            </div>
                            {[
                                { label: 'Masoor Dal', emoji: '🫘', pos: 'top-0 left-0' },
                                { label: 'Moong Dal', emoji: '🌿', pos: 'top-0 right-0' },
                                { label: 'Oats', emoji: '🌾', pos: 'bottom-0 left-4' },
                                { label: 'Rice', emoji: '🍚', pos: 'bottom-0 right-4' },
                                { label: 'Chana Dal', emoji: '🫘', pos: 'top-1/2 -translate-y-1/2 left-0' },
                                { label: 'Urad Dal', emoji: '🫙', pos: 'top-1/2 -translate-y-1/2 right-0' },
                            ].map(({ label, emoji, pos }) => (
                                <div key={label} className={`absolute ${pos} bg-white rounded-full px-4 py-2.5 shadow-lg border border-gray-100 flex items-center gap-2 text-sm font-semibold text-gray-700 hover:scale-105 transition-transform cursor-default`}>
                                    <span>{emoji}</span>
                                    {label}
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

            </div>
        </section>
    )
}
