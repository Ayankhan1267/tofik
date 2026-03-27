'use client'

import { useRef, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Sparkles, ScanFace, UserCheck, ArrowRight, CheckCircle2, Brain, Leaf } from 'lucide-react'

const benefits = [
    {
        icon: <ScanFace className="w-7 h-7" />,
        tag: '100% Free',
        title: 'AI Skin Analysis',
        subtitle: 'Know your skin in 2 minutes',
        desc: 'Our advanced AI analyzes your skin type, texture, and concerns precisely — no guesswork, no expensive tests.',
        points: [
            'Accurate skin type detection',
            'Measures oiliness, dryness & sensitivity',
            'Personalized product recommendations',
            'Results in under 2 minutes',
        ],
        cta: 'Start Free Analysis',
        ctaHref: '/skin-analysis',
        gradient: 'from-teal-500 to-cyan-500',
        bgGradient: 'from-teal-50 to-cyan-50',
        border: 'border-teal-100',
        tag_style: 'bg-teal-100 text-teal-700',
    },
    {
        icon: <Brain className="w-7 h-7" />,
        tag: '32 Parameters',
        title: 'Deep Skin Profile',
        subtitle: 'The complete picture of your skin',
        desc: "We don't just say 'oily' or 'dry' — 32 detailed parameters build your unique skin identity and track changes over time.",
        points: [
            'Hydration, sebum & pore analysis',
            'Texture, pigmentation & sensitivity score',
            'UV damage & aging indicators',
            'Ingredient compatibility check',
        ],
        cta: 'See How It Works',
        ctaHref: '/skin-analysis',
        gradient: 'from-violet-500 to-purple-500',
        bgGradient: 'from-violet-50 to-purple-50',
        border: 'border-violet-100',
        tag_style: 'bg-violet-100 text-violet-700',
    },
    {
        icon: <UserCheck className="w-7 h-7" />,
        tag: 'Expert Guidance',
        title: 'Specialist Consultation',
        subtitle: 'Real expert. Real results.',
        desc: 'Start with AI, then book a live 1-on-1 session with our certified skin specialists to get a custom routine designed just for you.',
        points: [
            '1-on-1 live video consultation',
            'Certified skin care specialists',
            'Custom skincare routine designed',
            'Ongoing follow-up support',
        ],
        cta: 'Book a Consultation',
        ctaHref: '/skin-analysis',
        gradient: 'from-rose-500 to-pink-500',
        bgGradient: 'from-rose-50 to-pink-50',
        border: 'border-rose-100',
        tag_style: 'bg-rose-100 text-rose-700',
    },
]

const steps = [
    { num: '01', icon: <Sparkles className="w-5 h-5" />, label: 'Take the Quiz', desc: '2-min skin quiz' },
    { num: '02', icon: <Brain className="w-5 h-5" />, label: 'Get Your Profile', desc: '32 parameters' },
    { num: '03', icon: <Leaf className="w-5 h-5" />, label: 'Receive Routine', desc: 'Personalized picks' },
    { num: '04', icon: <UserCheck className="w-5 h-5" />, label: 'Meet an Expert', desc: 'Live session' },
]

export default function AIBenefitsSection() {
    const router = useRouter()
    const sliderRef = useRef(null)

    useEffect(() => {
        const el = sliderRef.current
        if (!el) return
        const interval = setInterval(() => {
            if (el.scrollLeft + el.clientWidth >= el.scrollWidth - 10) {
                el.scrollTo({ left: 0, behavior: 'smooth' })
            } else {
                el.scrollBy({ left: el.clientWidth * 0.88, behavior: 'smooth' })
            }
        }, 3000)
        return () => clearInterval(interval)
    }, [])

    return (
        <section className="py-12 md:py-16 bg-gradient-to-b from-white to-gray-50/60">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

                {/* Header */}
                <div className="text-center mb-10">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0197a6] bg-teal-50 border border-teal-100 px-3 py-1 rounded-full mb-3">
                        <Sparkles className="w-3 h-3" />
                        India's Most Advanced Skin Science
                    </span>
                    <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold text-gray-900 mb-3">
                        Discover what your skin actually needs
                    </h2>
                    <p className="text-gray-500 text-sm md:text-base max-w-xl mx-auto">
                        Stop guessing. Our AI + specialist combination finds the right routine for your unique skin in minutes.
                    </p>
                </div>

                {/* 3 Benefit Cards — horizontal scroll on mobile, grid on md+ */}
                <div
                    ref={sliderRef}
                    className="flex md:grid md:grid-cols-3 gap-5 md:gap-6 mb-10 overflow-x-auto scrollbar-hide snap-x snap-mandatory md:overflow-visible md:snap-none pb-4 md:pb-0 -mx-4 px-4 md:mx-0 md:px-0"
                >
                    {benefits.map((item, i) => (
                        <div
                            key={i}
                            className={`relative bg-gradient-to-br ${item.bgGradient} border ${item.border} rounded-2xl p-6 flex flex-col group hover:shadow-lg transition-all duration-300 hover:-translate-y-1 overflow-hidden shrink-0 w-[82vw] sm:w-[65vw] md:w-auto snap-start`}>

                            {/* Background decoration */}
                            <div className={`absolute -top-8 -right-8 w-32 h-32 rounded-full bg-gradient-to-br ${item.gradient} opacity-10 group-hover:opacity-15 transition-opacity`} />

                            {/* Icon + Tag */}
                            <div className="flex items-start justify-between mb-4">
                                <div className={`p-2.5 rounded-xl bg-gradient-to-br ${item.gradient} text-white shadow-md`}>
                                    {item.icon}
                                </div>
                                <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${item.tag_style}`}>
                                    {item.tag}
                                </span>
                            </div>

                            <h3 className="text-lg font-bold text-gray-900 mb-0.5">{item.title}</h3>
                            <p className="text-xs font-medium text-gray-500 mb-2">{item.subtitle}</p>
                            <p className="text-sm text-gray-600 leading-relaxed mb-4">{item.desc}</p>

                            <ul className="space-y-2 mb-5 flex-1">
                                {item.points.map((p, j) => (
                                    <li key={j} className="flex items-start gap-2">
                                        <CheckCircle2 className="w-4 h-4 text-green-500 shrink-0 mt-0.5" />
                                        <span className="text-xs text-gray-600">{p}</span>
                                    </li>
                                ))}
                            </ul>

                            <button
                                onClick={() => router.push(item.ctaHref)}
                                className={`flex items-center justify-center gap-2 w-full py-2.5 rounded-xl bg-gradient-to-r ${item.gradient} text-white text-sm font-semibold shadow-sm hover:shadow-md transition-all duration-200`}>
                                {item.cta}
                                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                            </button>
                        </div>
                    ))}
                </div>

                {/* Process Steps */}
                <div className="bg-white border border-gray-100 rounded-2xl p-6 md:p-8 shadow-sm">
                    <p className="text-center text-xs font-semibold text-gray-400 uppercase tracking-widest mb-6">
                        How it works — 4 simple steps
                    </p>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                        {steps.map((s, i) => (
                            <div key={i} className="flex flex-col items-center text-center relative">
                                {i < steps.length - 1 && (
                                    <div className="hidden md:block absolute top-5 left-[60%] w-[78%] h-px bg-gradient-to-r from-[#0197a6]/30 to-transparent" />
                                )}
                                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#0197a6] to-[#017d89] text-white flex items-center justify-center shadow-md shadow-teal-200/50 mb-3">
                                    {s.icon}
                                </div>
                                <span className="text-[10px] font-bold text-[#0197a6] mb-1">{s.num}</span>
                                <span className="text-sm font-semibold text-gray-800">{s.label}</span>
                                <span className="text-xs text-gray-400 mt-0.5">{s.desc}</span>
                            </div>
                        ))}
                    </div>

                    <div className="mt-8 text-center">
                        <button
                            onClick={() => router.push('/skin-analysis')}
                            className="inline-flex items-center gap-2 bg-gradient-to-r from-[#0197a6] to-[#017d89] text-white font-semibold px-8 py-3 rounded-full text-sm shadow-lg shadow-teal-200/50 hover:shadow-teal-300/60 transition-all duration-200">
                            <Sparkles className="w-4 h-4" />
                            Get My Free Skin Analysis
                            <ArrowRight className="w-4 h-4" />
                        </button>
                        <p className="text-xs text-gray-400 mt-2">No credit card · 2 minutes · 50,000+ profiles created</p>
                    </div>
                </div>
            </div>
        </section>
    )
}
