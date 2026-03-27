'use client'
import { Leaf, Star, ShieldCheck, FlaskConical, Users, Award } from 'lucide-react'

const STATS = [
    { icon: Users, value: '50,000+', label: 'Happy Customers' },
    { icon: Star, value: '4.8★', label: 'Avg. Rating' },
    { icon: Leaf, value: '100%', label: 'Natural Ingredients' },
    { icon: ShieldCheck, value: 'Zero', label: 'Harsh Chemicals' },
    { icon: FlaskConical, value: 'Clinically', label: 'Tested & Safe' },
    { icon: Award, value: '18', label: 'Products' },
]

export default function TrustBar() {
    return (
        <div className="bg-white border-y border-gray-100 py-5 overflow-hidden">
            <div className="max-w-7xl mx-auto px-4">
                {/* Desktop */}
                <div className="hidden md:flex items-center justify-between gap-2">
                    {STATS.map(({ icon: Icon, value, label }) => (
                        <div key={label} className="flex items-center gap-3 group">
                            <div className="w-10 h-10 rounded-full bg-[#0197a6]/10 flex items-center justify-center flex-shrink-0 group-hover:bg-[#0197a6]/20 transition-colors">
                                <Icon className="w-5 h-5 text-[#0197a6]" />
                            </div>
                            <div>
                                <div className="font-bold text-gray-900 text-base leading-none">{value}</div>
                                <div className="text-xs text-gray-500 mt-0.5">{label}</div>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Mobile - scrollable */}
                <div className="md:hidden flex gap-6 overflow-x-auto scrollbar-hide pb-1">
                    {STATS.map(({ icon: Icon, value, label }) => (
                        <div key={label} className="flex items-center gap-2 flex-shrink-0">
                            <div className="w-8 h-8 rounded-full bg-[#0197a6]/10 flex items-center justify-center">
                                <Icon className="w-4 h-4 text-[#0197a6]" />
                            </div>
                            <div>
                                <div className="font-bold text-gray-900 text-sm leading-none">{value}</div>
                                <div className="text-xs text-gray-500">{label}</div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    )
}
