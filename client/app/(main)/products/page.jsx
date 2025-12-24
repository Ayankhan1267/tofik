'use client'

import { useState, useEffect, useMemo, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { ChevronDown, Filter, Search, X, Loader2, Package, AlertCircle, SlidersHorizontal } from 'lucide-react'
import Image from 'next/image'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Slider } from '@/components/ui/slider'
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from '@/components/ui/carousel'
import { ProductCard } from '@/components/common/ProductCard'
import { useProducts, transformProductData } from '@/hooks/useProducts'
import { Skeleton } from '@/components/ui/skeleton'

function ProductsSection() {
    const router = useRouter()
    const searchParams = useSearchParams()

    // Filter and search states
    const [searchTerm, setSearchTerm] = useState('')
    const [debouncedSearchTerm, setDebouncedSearchTerm] = useState('')
    const [selectedFilters, setSelectedFilters] = useState({
        category: [],
        skinType: [],
        skinConcerns: [],
        badges: []
    })
    const [priceRange, setPriceRange] = useState([0, 2000])
    const [sortBy, setSortBy] = useState('createdAt')
    const [sortOrder, setSortOrder] = useState('desc')
    const [page, setPage] = useState(1)
    const [showMobileFilters, setShowMobileFilters] = useState(false)
    const [limit] = useState(12)

    // Debounce search term
    useEffect(() => {
        const handler = setTimeout(() => {
            setDebouncedSearchTerm(searchTerm)
            setPage(1) // Reset to first page on new search
        }, 500)

        return () => {
            clearTimeout(handler)
        }
    }, [searchTerm])

    // Build query parameters for API
    const queryParams = useMemo(() => {
        const params = { page, limit, sortBy, sortOrder }

        if (debouncedSearchTerm) params.search = debouncedSearchTerm
        if (selectedFilters.category.length > 0) params.category = selectedFilters.category[0] // API takes single category
        if (selectedFilters.skinType.length > 0) params.skinType = selectedFilters.skinType[0] // API takes single skinType
        if (selectedFilters.skinConcerns.length > 0) params.skinConcerns = selectedFilters.skinConcerns[0] // API takes single concern
        if (selectedFilters.badges.length > 0) params.badges = selectedFilters.badges[0] // API takes single badge
        if (priceRange[0] > 0) params.minPrice = priceRange[0]
        if (priceRange[1] < 2000) params.maxPrice = priceRange[1]

        return params
    }, [debouncedSearchTerm, selectedFilters, priceRange, sortBy, sortOrder, page, limit])

    // Fetch products using the API
    const { data: productsData, isLoading, isError, error, refetch } = useProducts(queryParams)

    const products = productsData?.data?.products?.map(transformProductData) || []
    const pagination = productsData?.data?.pagination || {}

    // Filter options based on API categories and options
    const filterOptions = {
        category: [
            { value: 'combos', label: 'Combos' },
            { value: 'sunscreen', label: 'Sunscreen' },
            { value: 'moisturizer', label: 'Moisturizer' },
            { value: 'serum', label: 'Serum' },
            { value: 'cleanser', label: 'Cleanser' },
            { value: 'toner', label: 'Toner' },
            { value: 'face-oil', label: 'Face Oil' },
            { value: 'mask', label: 'Mask' }
        ],
        skinType: [
            { value: 'oily', label: 'Oily' },
            { value: 'dry', label: 'Dry' },
            { value: 'combination', label: 'Combination' },
            { value: 'sensitive', label: 'Sensitive' },
            { value: 'normal', label: 'Normal' },
            { value: 'mature', label: 'Mature' }
        ],
        skinConcerns: [
            { value: 'aging', label: 'Aging' },
            { value: 'acne', label: 'Acne' },
            { value: 'dryness', label: 'Dryness' },
            { value: 'wrinkles', label: 'Wrinkles' },
            { value: 'dark-spots', label: 'Dark Spots' },
            { value: 'sun-protection', label: 'Sun Protection' }
        ],
        badges: [
            { value: 'bestseller', label: 'Bestseller' },
            { value: 'new-arrival', label: 'New Arrival' },
            { value: 'editor-choice', label: "Editor's Choice" }
        ]
    }

    const sortOptions = [
        { value: 'createdAt-desc', label: 'Newest First', sortBy: 'createdAt', sortOrder: 'desc' },
        { value: 'createdAt-asc', label: 'Oldest First', sortBy: 'createdAt', sortOrder: 'asc' },
        { value: 'price-asc', label: 'Price: Low to High', sortBy: 'basePrice', sortOrder: 'asc' },
        { value: 'price-desc', label: 'Price: High to Low', sortBy: 'basePrice', sortOrder: 'desc' },
        { value: 'name-asc', label: 'Name: A to Z', sortBy: 'name', sortOrder: 'asc' },
        { value: 'name-desc', label: 'Name: Z to A', sortBy: 'name', sortOrder: 'desc' }
    ]

    // Update URL when filters change
    useEffect(() => {
        const params = new URLSearchParams()

        if (searchTerm) params.set('search', searchTerm)

        Object.entries(selectedFilters).forEach(([key, values]) => {
            if (values.length > 0) {
                params.set(key, values.join(','))
            }
        })

        if (priceRange[0] > 0 || priceRange[1] < 2000) {
            params.set('minPrice', priceRange[0].toString())
            params.set('maxPrice', priceRange[1].toString())
        }

        if (sortBy !== 'createdAt' || sortOrder !== 'desc') {
            params.set('sortBy', sortBy)
            params.set('sortOrder', sortOrder)
        }

        if (page > 1) {
            params.set('page', page.toString())
        }

        const queryString = params.toString()
        const newUrl = queryString ? `/products?${queryString}` : '/products'
        router.replace(newUrl, { scroll: false })
    }, [selectedFilters, priceRange, sortBy, sortOrder, page, searchTerm, router])

    // Read URL parameters on load
    useEffect(() => {
        const search = searchParams.get('search') || ''
        const filters = {
            category: searchParams.get('category')?.split(',').filter(Boolean) || [],
            skinType: searchParams.get('skinType')?.split(',').filter(Boolean) || [],
            skinConcerns: searchParams.get('skinConcerns')?.split(',').filter(Boolean) || [],
            badges: searchParams.get('badges')?.split(',').filter(Boolean) || []
        }
        const minPrice = parseInt(searchParams.get('minPrice')) || 0
        const maxPrice = parseInt(searchParams.get('maxPrice')) || 2000
        const urlSortBy = searchParams.get('sortBy') || 'createdAt'
        const urlSortOrder = searchParams.get('sortOrder') || 'desc'
        const urlPage = parseInt(searchParams.get('page')) || 1

        setSearchTerm(search)
        setDebouncedSearchTerm(search)
        setSelectedFilters(filters)
        setPriceRange([minPrice, maxPrice])
        setSortBy(urlSortBy)
        setSortOrder(urlSortOrder)
        setPage(urlPage)
    }, [searchParams])

    const handleFilterChange = (filterType, value) => {
        setSelectedFilters((prev) => ({
            ...prev,
            [filterType]: prev[filterType].includes(value) ? prev[filterType].filter((item) => item !== value) : [value] // For API compatibility, only allow single selection
        }))
        setPage(1) // Reset to first page
    }

    const handleSortChange = (sortOption) => {
        setSortBy(sortOption.sortBy)
        setSortOrder(sortOption.sortOrder)
        setPage(1) // Reset to first page
    }

    const clearAllFilters = () => {
        setSelectedFilters({
            category: [],
            skinType: [],
            skinConcerns: [],
            badges: []
        })
        setPriceRange([0, 2000])
        setSearchTerm('')
        setDebouncedSearchTerm('')
        setPage(1)
    }

    const getActiveFilterCount = () => {
        return Object.values(selectedFilters).flat().length + (priceRange[0] > 0 || priceRange[1] < 2000 ? 1 : 0) + (debouncedSearchTerm ? 1 : 0)
    }

    // Loading skeleton component
    const ProductSkeleton = () => (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100/80 overflow-hidden">
            <Skeleton className="aspect-square w-full" />
            <div className="p-4 space-y-4">
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-3 w-1/2" />
                <div className="flex gap-2">
                    <Skeleton className="h-8 w-16" />
                    <Skeleton className="h-8 w-16" />
                    <Skeleton className="h-8 w-16" />
                </div>
                <div className="flex justify-between items-center">
                    <Skeleton className="h-6 w-20" />
                    <Skeleton className="h-4 w-16" />
                </div>
                <Skeleton className="h-12 w-full" />
            </div>
        </div>
    )

    const FilterSection = () => (
        <div className="w-full lg:w-80 ">
            <div className="sticky top-4">
                <div className="flex items-center justify-between mb-6">
                    <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                        <SlidersHorizontal className="w-5 h-5" />
                        FILTERS
                        {getActiveFilterCount() > 0 && (
                            <Badge
                                variant="secondary"
                                className="ml-2">
                                {getActiveFilterCount()}
                            </Badge>
                        )}
                    </h2>
                    {getActiveFilterCount() > 0 && (
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={clearAllFilters}
                            className="text-sm text-red-600 hover:text-red-700">
                            Clear All
                        </Button>
                    )}
                </div>

                {/* Price Range */}
                <div className="mb-6">
                    <label className="text-sm font-medium text-gray-900 block mb-3">Price Range</label>
                    <div className="px-2">
                        <Slider
                            value={priceRange}
                            onValueChange={setPriceRange}
                            max={2000}
                            min={0}
                            step={50}
                            className="mb-3"
                        />
                        <div className="flex justify-between text-sm text-gray-600">
                            <span>₹{priceRange[0]}</span>
                            <span>₹{priceRange[1]}</span>
                        </div>
                    </div>
                </div>

                <Accordion
                    type="multiple"
                    defaultValue={['category']}
                    className="space-y-0">
                    {Object.entries(filterOptions).map(([filterType, options]) => (
                        <AccordionItem
                            key={filterType}
                            value={filterType}
                            className="border-b border-gray-200">
                            <AccordionTrigger className="text-sm font-medium text-gray-900 capitalize py-4 hover:no-underline">
                                {filterType.replace(/([A-Z])/g, ' $1').trim()}
                                {selectedFilters[filterType].length > 0 && (
                                    <Badge
                                        variant="secondary"
                                        className="ml-2">
                                        {selectedFilters[filterType].length}
                                    </Badge>
                                )}
                            </AccordionTrigger>
                            <AccordionContent className="pb-4">
                                <div className="space-y-3">
                                    {options.map((option) => (
                                        <label
                                            key={option.value}
                                            className="flex items-center space-x-3 cursor-pointer group">
                                            <input
                                                type="radio" // Changed to radio for single selection
                                                name={filterType}
                                                checked={selectedFilters[filterType].includes(option.value)}
                                                onChange={() => handleFilterChange(filterType, option.value)}
                                                className="w-4 h-4 text-primary border-gray-300 focus:ring-primary"
                                            />
                                            <span className="text-sm text-gray-700 group-hover:text-primary transition-colors">{option.label}</span>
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
        <div className="min-h-screen bg-gray-50">
            {/* Hero Banner */}
            <div className="relative aspect-21/9 sm:aspect-21/6 overflow-hidden">
                <Image
                    src="/posters/skinbanner.png"
                    alt="Products Banner"
                    fill
                    className="object-cover hidden sm:block"
                    quality={100}
                    priority
                />
                <Image
                    src="/posters/skinmobile.png"
                    alt="Products Banner"
                    fill
                    className="object-cover sm:hidden"
                    quality={100}
                    priority
                />
            </div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <div className="flex flex-col lg:flex-row gap-8">
                    {/* Desktop Filters */}
                    <div className="hidden lg:block">
                        <FilterSection />
                    </div>

                    {/* Main Content */}
                    <div className="flex-1">
                        {/* Mobile Filter Toggle */}
                        <div className="lg:hidden mb-6">
                            <Button
                                variant="outline"
                                onClick={() => setShowMobileFilters(!showMobileFilters)}
                                className="w-full justify-center gap-2">
                                <Filter className="w-4 h-4" />
                                Filters
                                {getActiveFilterCount() > 0 && (
                                    <Badge
                                        variant="secondary"
                                        className="ml-1">
                                        {getActiveFilterCount()}
                                    </Badge>
                                )}
                            </Button>
                        </div>

                        {/* Mobile Filters */}
                        {showMobileFilters && (
                            <div className="lg:hidden mb-6 bg-white p-4 rounded-lg border shadow-sm">
                                <FilterSection />
                            </div>
                        )}

                        {/* Results Header */}
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6 gap-4">
                            <div className="flex items-center gap-4">
                                <p className="text-sm text-gray-600">
                                    {isLoading ? 'Loading...' : `Showing ${pagination.count || 0} of ${pagination.totalItems || 0} products`}
                                </p>
                                {getActiveFilterCount() > 0 && (
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={clearAllFilters}
                                        className="text-xs">
                                        Clear Filters
                                    </Button>
                                )}
                            </div>

                            <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                    <Button
                                        variant="outline"
                                        className="gap-2 min-w-50 justify-between">
                                        Sort: {sortOptions.find((opt) => opt.sortBy === sortBy && opt.sortOrder === sortOrder)?.label || 'Default'}
                                        <ChevronDown className="w-4 h-4" />
                                    </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent
                                    align="end"
                                    className="w-48">
                                    {sortOptions.map((option) => (
                                        <DropdownMenuItem
                                            key={option.value}
                                            onClick={() => handleSortChange(option)}
                                            className={`cursor-pointer ${
                                                sortBy === option.sortBy && sortOrder === option.sortOrder ? 'bg-primary/10 text-primary' : ''
                                            }`}>
                                            {option.label}
                                        </DropdownMenuItem>
                                    ))}
                                </DropdownMenuContent>
                            </DropdownMenu>
                        </div>

                        {/* Products Display */}
                        {isLoading ? (
                            <>
                                {/* Mobile Loading Skeleton */}
                                <div className="lg:hidden">
                                    <Carousel
                                        opts={{
                                            align: 'start',
                                            dragFree: true
                                        }}
                                        className="w-full">
                                        <CarouselContent className="-ml-4 px-4">
                                            {[...Array(6)].map((_, index) => (
                                                <CarouselItem
                                                    key={index}
                                                    className="basis-[80%] pl-4">
                                                    <ProductSkeleton />
                                                </CarouselItem>
                                            ))}
                                        </CarouselContent>
                                    </Carousel>
                                </div>

                                {/* Desktop Loading Skeleton */}
                                <div className="hidden lg:grid lg:grid-cols-3 gap-6">
                                    {[...Array(6)].map((_, index) => (
                                        <ProductSkeleton key={index} />
                                    ))}
                                </div>
                            </>
                        ) : isError ? (
                            <div className="text-center py-12">
                                <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
                                <h3 className="text-lg font-medium text-gray-900 mb-2">Error Loading Products</h3>
                                <p className="text-gray-600 mb-4">{error?.message || 'Something went wrong'}</p>
                                <Button onClick={() => refetch()}>Try Again</Button>
                            </div>
                        ) : products.length === 0 ? (
                            <div className="text-center py-12">
                                <Package className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                                <h3 className="text-lg font-medium text-gray-900 mb-2">No Products Found</h3>
                                <p className="text-gray-600 mb-4">
                                    {getActiveFilterCount() > 0
                                        ? 'Try adjusting your filters to see more products'
                                        : 'No products are currently available'}
                                </p>
                                {getActiveFilterCount() > 0 && (
                                    <Button
                                        variant="outline"
                                        onClick={clearAllFilters}>
                                        Clear All Filters
                                    </Button>
                                )}
                            </div>
                        ) : (
                            <>
                                {/* Mobile Carousel */}
                                <div className="lg:hidden">
                                    <Carousel
                                        opts={{
                                            align: 'start',
                                            dragFree: true
                                        }}
                                        className="w-full">
                                        <CarouselContent className="-ml-4 px-4">
                                            {products.map((product) => (
                                                <CarouselItem
                                                    key={product.id}
                                                    className="basis-[55%] pl-4 max-sm:pl-2">
                                                    <ProductCard product={product} />
                                                </CarouselItem>
                                            ))}
                                        </CarouselContent>
                                        <CarouselPrevious className="absolute left-2 top-1/2 -translate-y-1/2" />
                                        <CarouselNext className="absolute right-2 top-1/2 -translate-y-1/2" />
                                    </Carousel>
                                </div>

                                {/* Desktop Grid */}
                                <div className="hidden lg:grid lg:grid-cols-3 gap-6">
                                    {products.map((product) => (
                                        <ProductCard
                                            key={product.id}
                                            product={product}
                                        />
                                    ))}
                                </div>

                                {/* Pagination */}
                                {pagination.total > 1 && (
                                    <div className="flex items-center justify-center gap-4 mt-12">
                                        <Button
                                            variant="outline"
                                            onClick={() => setPage(page - 1)}
                                            disabled={page <= 1 || isLoading}>
                                            Previous
                                        </Button>
                                        <span className="text-sm text-gray-600">
                                            Page {pagination.current} of {pagination.total}
                                        </span>
                                        <Button
                                            variant="outline"
                                            onClick={() => setPage(page + 1)}
                                            disabled={page >= pagination.total || isLoading}>
                                            Next
                                        </Button>
                                    </div>
                                )}
                            </>
                        )}
                    </div>
                </div>
            </div>
        </div>
    )
}

export default function ProductsPage() {
    return (
        <Suspense
            fallback={
                <div className="min-h-screen flex items-center justify-center">
                    <Loader2 className="w-8 h-8 animate-spin text-primary" />
                </div>
            }>
            <ProductsSection />
        </Suspense>
    )
}
