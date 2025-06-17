'use client'

import { useState, useEffect, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { ChevronDown, Filter, ListFilterPlus, Loader } from 'lucide-react'
import Image from 'next/image'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { Button } from '@/components/ui/button'
import { ProductCard } from '@/components/common/ProductCard'

function ProductsSection() {
    const router = useRouter()
    const searchParams = useSearchParams()

    const [selectedFilters, setSelectedFilters] = useState({
        category: [],
        ingredients: [],
        concerns: []
    })
    const [sortBy, setSortBy] = useState('featured')
    const [showMobileFilters, setShowMobileFilters] = useState(false)

    const products = [
        {
            id: 1,
            name: 'Bello Sunscreen Lotion SPF 50+',
            category: 'Oily',
            image: '/images/sunscreen1.jpg',
            rating: 4.8,
            reviewCount: 179,
            price: 499,
            originalPrice: 624,
            discount: '20% OFF',
            sizes: ['100g', '80g', '50g'],
            defaultSize: '100g',
            bestseller: true
        },
        {
            id: 2,
            name: '10% Niacinamide Serum with vitamin c',
            category: 'Dry',
            image: '/images/serum1.jpg',
            rating: 4.4,
            reviewCount: 179,
            price: 499,
            originalPrice: 624,
            discount: '20% OFF',
            sizes: ['100g', '80g', '50g'],
            defaultSize: '100g',
            bestseller: false,
            new: false
        },
        {
            id: 3,
            name: 'Japanese Sunscreen Gel SPF 70 PA+',
            category: 'Sensitive',
            image: '/images/sunscreen2.jpg',
            rating: 4.4,
            reviewCount: 179,
            price: 499,
            originalPrice: 624,
            discount: '20% OFF',
            sizes: ['100g', '80g', '50g'],
            defaultSize: '100g',
            bestseller: false,
            new: false
        }
    ]

    const filterOptions = {
        category: ['Sunscreen', 'Moisturizer', 'Serum', 'Face wash', 'Cleanser'],
        ingredients: ['Vitamin C', 'Niacinamide', 'Hyaluronic Acid', 'Retinol', 'Salicylic Acid'],
        concerns: ['Acne', 'Dark Spots', 'Aging', 'Dryness', 'Sun Protection']
    }

    const sortOptions = [
        { value: 'featured', label: 'Featured' },
        { value: 'price-low-high', label: 'Price: Low to High' },
        { value: 'price-high-low', label: 'Price: High to Low' },
        { value: 'rating', label: 'Rating' },
        { value: 'newest', label: 'Newest' }
    ]

    useEffect(() => {
        const params = new URLSearchParams()

        Object.entries(selectedFilters).forEach(([key, values]) => {
            if (values.length > 0) {
                params.set(key, values.join(','))
            }
        })

        if (sortBy !== 'featured') {
            params.set('sort', sortBy)
        }

        const queryString = params.toString()
        const newUrl = queryString ? `/products?${queryString}` : '/products'
        router.replace(newUrl, { scroll: false })
    }, [selectedFilters, sortBy, router])

    useEffect(() => {
        const filters = {
            category: searchParams.get('category')?.split(',') || [],
            ingredients: searchParams.get('ingredients')?.split(',') || [],
            concerns: searchParams.get('concerns')?.split(',') || []
        }
        setSelectedFilters(filters)
        setSortBy(searchParams.get('sort') || 'featured')
    }, [searchParams])

    const handleFilterChange = (filterType, value) => {
        setSelectedFilters((prev) => ({
            ...prev,
            [filterType]: prev[filterType].includes(value) ? prev[filterType].filter((item) => item !== value) : [...prev[filterType], value]
        }))
    }

    const clearAllFilters = () => {
        setSelectedFilters({
            category: [],
            ingredients: [],
            concerns: []
        })
    }

    const FilterSection = () => (
        <div className="w-full lg:w-80 bg-white">
            <div className="sticky top-4">
                <div className="flex items-center justify-between mb-6 ">
                    <h2 className=" text-gray-900 flex items-center gap-2 underline text-lg font-semibold">
                        FILTERS
                        <ListFilterPlus className="w-5 h-5 ml-2" />
                    </h2>
                    {(selectedFilters.category.length > 0 || selectedFilters.ingredients.length > 0 || selectedFilters.concerns.length > 0) && (
                        <Button
                            variant="ghost"
                            onClick={clearAllFilters}
                            className="text-sm text-gray-900">
                            Clear All
                        </Button>
                    )}
                </div>

                <Accordion
                    type="multiple"
                    defaultValue={[]}
                    className="space-y-0">
                    {Object.entries(filterOptions).map(([filterType, options]) => (
                        <AccordionItem
                            key={filterType}
                            value={filterType}
                            className="border-b border-gray-200">
                            <AccordionTrigger className="text-sm font-medium text-gray-900 uppercase tracking-wide py-4 hover:no-underline">
                                {filterType}
                            </AccordionTrigger>
                            <AccordionContent className="pb-4">
                                <div className="space-y-3">
                                    {options.map((option) => (
                                        <label
                                            key={option}
                                            className="flex items-center space-x-3 cursor-pointer">
                                            <input
                                                type="checkbox"
                                                checked={selectedFilters[filterType].includes(option)}
                                                onChange={() => handleFilterChange(filterType, option)}
                                                className="w-4 h-4 text-primary border-gray-300 rounded focus:ring-primary"
                                            />
                                            <span className="text-sm text-gray-700">{option}</span>
                                        </label>
                                    ))}
                                </div>
                            </AccordionContent>
                        </AccordionItem>
                    ))}
                </Accordion>
            </div>
        </div>
    )

    return (
        <div className="min-h-screen ">
            <Image
                src="/images/products-banner.png"
                alt="Products Banner"
                width={1000}
                height={1000}
                className="w-full h-full object-cover"
                quality={100}
            />

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <div className="flex flex-col lg:flex-row gap-8">
                    <div className="hidden lg:block">
                        <FilterSection />
                    </div>

                    <div className="flex-1">
                        <div className="lg:hidden mb-6 underline">
                            <Button
                                variant="outline"
                                onClick={() => setShowMobileFilters(!showMobileFilters)}
                                className="w-full justify-center gap-2 text-gray-900 text-lg font-semibold">
                                <Filter className="w-4 h-4  " />
                                Filters
                            </Button>
                        </div>

                        {showMobileFilters && (
                            <div className="lg:hidden mb-6 bg-white p-4 rounded-lg border">
                                <FilterSection />
                            </div>
                        )}

                        <div className="flex items-center justify-between mb-6">
                            <p className="text-sm text-gray-900">Showing {products.length} products</p>

                            <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                    <Button
                                        variant="link"
                                        className="gap-2 text-gray-900 underline text-lg font-semibold">
                                        SORT BY
                                        <ChevronDown className="w-4 h-4" />
                                    </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent
                                    align="end"
                                    className="w-48">
                                    {sortOptions.map((option) => (
                                        <DropdownMenuItem
                                            key={option.value}
                                            onClick={() => setSortBy(option.value)}
                                            className={`cursor-pointer ${sortBy === option.value ? 'bg-gray-100' : ''}`}>
                                            {option.label}
                                        </DropdownMenuItem>
                                    ))}
                                </DropdownMenuContent>
                            </DropdownMenu>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {products.map((product) => (
                                <ProductCard
                                    key={product.id}
                                    product={product}
                                />
                            ))}
                        </div>

                        <div className="text-center mt-12">
                            <Button
                                variant="outline"
                                className="px-8 py-3">
                                Load More Products
                            </Button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default function ProductsPage() {
    return (
        <Suspense fallback={<Loader className=" animate-spin mx-auto my-auto w-full h-full" />}>
            <ProductsSection />
        </Suspense>
    )
}
