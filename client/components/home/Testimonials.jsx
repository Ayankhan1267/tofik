'use client'
import { useRef } from 'react'
import { Star, ChevronLeft, ChevronRight, Quote } from 'lucide-react'

const REVIEWS = [
    { name: 'Priya Sharma', location: 'Delhi', rating: 5, product: 'Moong Magic Serum', avatar: 'PS', color: 'bg-teal-100 text-teal-700', review: 'Rabt Naturals ne kuch toh jaadu kiya hai — mere daag dhabbe kam ho gaye aur skin ekdum soft ho gayi hai. 3 mahine se use kar rahi hoon, wapas nahi jaungi!' },
    { name: 'Anjali Singh', location: 'Mumbai', rating: 5, product: 'Masoor Glow Serum', avatar: 'AS', color: 'bg-rose-100 text-rose-700', review: 'Amazing product! My skin has completely transformed. The texture is smooth and absorbs quickly. Dark spots have reduced so much in just 6 weeks.' },
    { name: 'Neha Gupta', location: 'Pune', rating: 5, product: 'Oats Care Moisturizer', avatar: 'NG', color: 'bg-amber-100 text-amber-700', review: 'Best moisturizer for sensitive skin! No breakouts, no irritation. Skin stays hydrated all day even in AC. Real ingredients, real results. Love it!' },
    { name: 'Rahul Kumar', location: 'Bangalore', rating: 5, product: 'Moong Magic Cleanser', avatar: 'RK', color: 'bg-blue-100 text-blue-700', review: 'Pehle bhot products use kiye the but koi kaam nahi aaya. Yeh product sach mein best hai. Acne kam hua, pores tight hue. Highly recommended!' },
    { name: 'Kavita Patel', location: 'Ahmedabad', rating: 5, product: 'Masoor Glow Moisturizer', avatar: 'KP', color: 'bg-purple-100 text-purple-700', review: 'Switched from a luxury brand to Rabt Naturals. Honestly no difference in quality but big difference in price! Natural ingredients genuinely work wonders.' },
    { name: 'Deepika Joshi', location: 'Jaipur', rating: 5, product: 'Oats Care Serum', avatar: 'DJ', color: 'bg-green-100 text-green-700', review: 'Meri teenage daughter ke liye liya tha acne ke liye. 3 hafte mein clearly better ho gayi skin. Thank you Rabt! Pure natural ingredients ka fark dikh raha hai.' },
    { name: 'Sunita Verma', location: 'Hyderabad', rating: 5, product: 'Moong Magic Toner', avatar: 'SV', color: 'bg-orange-100 text-orange-700', review: 'Been using this for 3 months. No more dry patches! My skin looks brighter and more even-toned. The pulse ingredient concept is innovative and truly works!' },
    { name: 'Pooja Mishra', location: 'Lucknow', rating: 4, product: 'Masoor Glow Cleanser', avatar: 'PM', color: 'bg-cyan-100 text-cyan-700', review: 'Good product! Thoda mehnga hai but worth it in the long run. Natural ingredients ka fark clearly dikh raha hai. My complexion has noticeably improved.' },
    { name: 'Amit Shah', location: 'Chennai', rating: 5, product: 'Eye Pulse Cream', avatar: 'AM', color: 'bg-indigo-100 text-indigo-700', review: 'Dark circles for years — tried everything. Eye Pulse actually works! Caffeine + peptides combination is brilliant. Puffiness reduced in just 2 weeks.' },
]

function Stars({ rating }) {
    return (
        <div className="flex gap-0.5">
            {[...Array(5)].map((_, i) => (
                <Star key={i} className={`w-4 h-4 ${i < rating ? 'fill-amber-400 text-amber-400' : 'fill-gray-200 text-gray-200'}`} />
            ))}
        </div>
    )
}

export default function Testimonials() {
    const scrollRef = useRef(null)

    const scroll = (dir) => {
        if (scrollRef.current) {
            scrollRef.current.scrollBy({ left: dir * 340, behavior: 'smooth' })
        }
    }

    return (
        <section className="py-8 sm:py-16 bg-gradient-to-br from-gray-50 to-teal-50/30 overflow-hidden">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                {/* Header */}
                <div className="flex items-end justify-between mb-10">
                    <div>
                        <span className="text-[#0197a6] font-semibold text-sm uppercase tracking-wider">Verified Reviews</span>
                        <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mt-1">
                            What Our Customers Say
                        </h2>
                        <div className="flex items-center gap-3 mt-3">
                            <div className="flex gap-0.5">
                                {[...Array(5)].map((_, i) => <Star key={i} className="w-5 h-5 fill-amber-400 text-amber-400" />)}
                            </div>
                            <span className="text-gray-600 font-medium text-sm">4.8/5 from 50,000+ customers</span>
                        </div>
                    </div>
                    <div className="hidden sm:flex gap-2">
                        <button onClick={() => scroll(-1)} className="w-10 h-10 rounded-full border-2 border-gray-200 flex items-center justify-center hover:border-[#0197a6] hover:text-[#0197a6] transition-all">
                            <ChevronLeft className="w-5 h-5" />
                        </button>
                        <button onClick={() => scroll(1)} className="w-10 h-10 rounded-full border-2 border-gray-200 flex items-center justify-center hover:border-[#0197a6] hover:text-[#0197a6] transition-all">
                            <ChevronRight className="w-5 h-5" />
                        </button>
                    </div>
                </div>

                {/* Cards */}
                <div ref={scrollRef} className="flex gap-5 overflow-x-auto scrollbar-hide pb-4" style={{ scrollSnapType: 'x mandatory' }}>
                    {REVIEWS.map((r, i) => (
                        <div
                            key={i}
                            className="flex-shrink-0 w-[300px] sm:w-[320px] bg-white rounded-2xl p-6 shadow-sm hover:shadow-lg transition-all duration-300 border border-gray-100 hover:border-[#0197a6]/20 group"
                            style={{ scrollSnapAlign: 'start' }}
                        >
                            <Quote className="w-8 h-8 text-[#0197a6]/20 mb-3" />
                            <p className="text-gray-700 text-sm leading-relaxed mb-5 line-clamp-4">"{r.review}"</p>
                            <Stars rating={r.rating} />
                            <div className="mt-3 mb-4">
                                <span className="text-xs bg-[#0197a6]/10 text-[#0197a6] px-2.5 py-1 rounded-full font-medium">{r.product}</span>
                            </div>
                            <div className="flex items-center gap-3 pt-4 border-t border-gray-100">
                                <div className={`w-10 h-10 rounded-full ${r.color} flex items-center justify-center font-bold text-sm flex-shrink-0`}>
                                    {r.avatar}
                                </div>
                                <div>
                                    <div className="font-semibold text-gray-900 text-sm">{r.name}</div>
                                    <div className="text-xs text-gray-500">{r.location} · Verified Buyer</div>
                                </div>
                                <div className="ml-auto text-green-500">
                                    <svg viewBox="0 0 24 24" className="w-5 h-5" fill="currentColor">
                                        <path fillRule="evenodd" d="M2.25 12c0-5.385 4.365-9.75 9.75-9.75s9.75 4.365 9.75 9.75-4.365 9.75-9.75 9.75S2.25 17.385 2.25 12zm13.36-1.814a.75.75 0 10-1.22-.872l-3.236 4.53L9.53 12.22a.75.75 0 00-1.06 1.06l2.25 2.25a.75.75 0 001.14-.094l3.75-5.25z" clipRule="evenodd" />
                                    </svg>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                <div className="flex justify-center gap-3 mt-6 sm:hidden">
                    <button onClick={() => scroll(-1)} className="w-10 h-10 rounded-full border-2 border-gray-200 flex items-center justify-center">
                        <ChevronLeft className="w-5 h-5" />
                    </button>
                    <button onClick={() => scroll(1)} className="w-10 h-10 rounded-full border-2 border-gray-200 flex items-center justify-center">
                        <ChevronRight className="w-5 h-5" />
                    </button>
                </div>
            </div>
        </section>
    )
}
