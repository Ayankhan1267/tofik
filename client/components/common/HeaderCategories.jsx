'use client'

import { useRouter } from 'next/navigation'
import Image from 'next/image'
import { useCategories } from '@/hooks/useCategories'

const FALLBACK_CATEGORIES = [
    { name: 'Cleanser', slug: 'cleanser', image: { url: '/posters/masoorcleansericon.png' } },
    { name: 'Serum', slug: 'serum', image: { url: '/posters/serumicon.png' } },
    { name: 'Moisturizer', slug: 'moisturizer', image: { url: '/posters/oatsmoisicon.png' } },
    { name: 'Sunscreen', slug: 'sunscreen', image: { url: '/posters/oatssunscreenicon.png' } },
    { name: 'Toner', slug: 'toner', image: { url: '/posters/moongtonericon.png' } },
]

const HeaderCategories = () => {
    const router = useRouter()
    const { data: apiCategories } = useCategories()
    const categories = (apiCategories && apiCategories.length > 0) ? apiCategories : FALLBACK_CATEGORIES

    const handleClick = (item) => {
        router.push(`/products?category=${item.slug || item.id || item._id}`)
    }

    return (
        <nav className="bg-white border-b border-gray-100">
            {/* Simple horizontal scroll — works on both mobile & desktop */}
            <div className="overflow-x-auto scrollbar-hide">
                <div className="flex items-center justify-start md:justify-center gap-6 md:gap-10 px-5 md:px-8 py-4 md:py-5 w-max md:w-full mx-auto">
                    {categories.map((item, index) => (
                        <button
                            key={item._id || item.slug || index}
                            onClick={() => handleClick(item)}
                            className="flex flex-col items-center gap-2 group cursor-pointer flex-shrink-0 transition-all duration-200">
                            <div className="w-16 h-16 md:w-20 md:h-20 rounded-full overflow-hidden ring-2 ring-gray-100 group-hover:ring-[#0197a6]/50 shadow-sm group-hover:shadow-md transition-all duration-200 group-hover:scale-105 bg-gradient-to-br from-teal-50 to-white">
                                <Image
                                    src={item.image?.url || item.image}
                                    alt={item.name}
                                    width={80}
                                    height={80}
                                    className="object-cover w-full h-full group-hover:scale-110 transition-transform duration-300"
                                />
                            </div>
                            <span className="text-xs md:text-sm font-semibold text-gray-600 group-hover:text-[#0197a6] transition-colors duration-200 whitespace-nowrap">
                                {item.name}
                            </span>
                        </button>
                    ))}
                </div>
            </div>
        </nav>
    )
}

export default HeaderCategories
