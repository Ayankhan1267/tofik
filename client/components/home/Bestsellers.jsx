'use client'

import { useState } from 'react'
import { ChevronDown } from 'lucide-react'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { toast } from 'sonner'
import { ProductCard } from '../common/ProductCard'
import { Heading } from '../ui/heading'

const Bestsellers = () => {
    const [activeTab, setActiveTab] = useState('sunscreen')

    const categories = [
        { id: 'sunscreen', label: 'Sunscreen' },
        { id: 'moisturizer', label: 'Moisturizer' },
        { id: 'serum', label: 'Serum' },
        { id: 'face-wash', label: 'Face wash' }
    ]

    const products = {
        sunscreen: [
            {
                id: 1,
                name: 'Bello Sunscreen Lotion SPF 50+',
                category: 'All Skins Type',
                image: '/images/product1.png',
                rating: 4.5,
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
                name: 'Japanese Sunscreen Gel SPF 70 PA+',
                category: 'All Skins Type',
                image: '/images/product1.png',
                rating: 4.6,
                reviewCount: 179,
                price: 499,
                originalPrice: 624,
                discount: '20% OFF',
                sizes: ['100g', '80g', '50g'],
                defaultSize: '100g',
                bestseller: true
            }
        ],
        moisturizer: [
            {
                id: 3,
                name: 'Hydrating Day Moisturizer',
                category: 'All Skins Type',
                image: '/images/moisturizer1.jpg',
                rating: 4.4,
                reviewCount: 165,
                price: 399,
                originalPrice: 499,
                discount: '20% OFF',
                sizes: ['100g', '80g', '50g'],
                defaultSize: '100g',
                bestseller: true
            },
            {
                id: 4,
                name: 'Night Repair Moisturizer',
                category: 'All Skins Type',
                image: '/images/moisturizer2.jpg',
                rating: 4.7,
                reviewCount: 203,
                price: 549,
                originalPrice: 686,
                discount: '20% OFF',
                sizes: ['100g', '80g', '50g'],
                defaultSize: '100g',
                bestseller: true
            }
        ],
        serum: [
            {
                id: 5,
                name: '10% Niacinamide Serum with vitamin c',
                category: 'All Skins Type',
                image: '/images/serum1.jpg',
                rating: 4.3,
                reviewCount: 179,
                price: 499,
                originalPrice: 624,
                discount: '20% OFF',
                sizes: ['100g', '80g', '50g'],
                defaultSize: '100g',
                bestseller: true
            },
            {
                id: 6,
                name: 'Vitamin C Brightening Serum',
                category: 'All Skins Type',
                image: '/images/serum2.jpg',
                rating: 4.8,
                reviewCount: 234,
                price: 599,
                originalPrice: 749,
                discount: '20% OFF',
                sizes: ['100g', '80g', '50g'],
                defaultSize: '100g',
                bestseller: true
            }
        ],
        'face-wash': [
            {
                id: 7,
                name: 'Phyto-Retinol Advanced Clinical Cream',
                category: 'All Skins Type',
                image: '/images/facewash1.jpg',
                rating: 4.1,
                reviewCount: 179,
                price: 499,
                originalPrice: 624,
                discount: '20% OFF',
                sizes: ['100g', '80g', '50g'],
                defaultSize: '100g',
                bestseller: true
            },
            {
                id: 8,
                name: 'Gentle Foam Cleanser',
                category: 'All Skins Type',
                image: '/images/facewash2.jpg',
                rating: 4.5,
                reviewCount: 156,
                price: 349,
                originalPrice: 436,
                discount: '20% OFF',
                sizes: ['100g', '80g', '50g'],
                defaultSize: '100g',
                bestseller: true
            }
        ]
    }

    const handleTabChange = (value) => {
        setActiveTab(value)
    }

    const getActiveCategory = () => {
        return categories.find((cat) => cat.id === activeTab)
    }

    const toggleFavorite = (productId) => {
        setFavorites((prev) => {
            const newFavorites = new Set(prev)
            if (newFavorites.has(productId)) {
                newFavorites.delete(productId)
                toast.success('Removed from favorites')
            } else {
                newFavorites.add(productId)
                toast.success('Added to favorites')
            }
            return newFavorites
        })
    }

    return (
        <section className="pt-16 bg-white">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <Heading title="Bestsellers" />

                <div className="block sm:hidden mb-8">
                    <div className="relative">
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button
                                    variant="outline"
                                    className="w-full justify-between h-14 text-base font-medium border-2 border-gray-200 bg-white hover:border-primary hover:bg-gray-50 rounded-xl px-6 shadow-sm">
                                    <span className="flex items-center gap-3">
                                        <span className="w-2 h-2 bg-primary rounded-full"></span>
                                        {getActiveCategory()?.label || 'Select Category'}
                                    </span>
                                    <ChevronDown className="w-5 h-5 text-gray-500" />
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent
                                className="w-[calc(100vw-2rem)] mx-4 mt-2 border-2 border-gray-100 shadow-lg rounded-xl p-2"
                                align="start">
                                {categories.map((category) => (
                                    <DropdownMenuItem
                                        key={category.id}
                                        onClick={() => handleTabChange(category.id)}
                                        className={cn(
                                            'text-base py-4 px-4 cursor-pointer rounded-lg mb-1 font-medium transition-all duration-200',
                                            'flex items-center gap-3',
                                            activeTab === category.id ? 'bg-primary text-white shadow-sm' : 'hover:bg-gray-50 text-gray-700'
                                        )}>
                                        <span className={cn('w-2 h-2 rounded-full', activeTab === category.id ? 'bg-white' : 'bg-primary')}></span>
                                        {category.label}
                                        {activeTab === category.id && (
                                            <span className="ml-auto text-xs bg-white/20 px-2 py-1 rounded-full">Active</span>
                                        )}
                                    </DropdownMenuItem>
                                ))}
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </div>
                </div>

                <Tabs
                    value={activeTab}
                    onValueChange={handleTabChange}
                    className="w-full">
                    <div className="hidden sm:block mb-12">
                        <TabsList className="flex justify-center gap-4 bg-transparent border-0 p-0 mx-auto">
                            {categories.map((category) => (
                                <TabsTrigger
                                    key={category.id}
                                    value={category.id}
                                    className={cn(
                                        'rounded-md px-6 py-2.5 text-base font-medium min-w-[140px]',
                                        'transition-all duration-200',
                                        'data-[state=active]:bg-primary data-[state=active]:text-white data-[state=active]:shadow-md',
                                        'data-[state=inactive]:bg-white data-[state=inactive]:border data-[state=inactive]:border-gray-200 data-[state=inactive]:shadow-sm'
                                    )}>
                                    {category.label}
                                </TabsTrigger>
                            ))}
                        </TabsList>
                    </div>

                    <div className="hidden xs:block sm:hidden mb-8">
                        <div className="relative">
                            <div className="overflow-x-auto scrollbar-hide">
                                <TabsList className="flex gap-3 bg-transparent border-0 p-0 w-max">
                                    {categories.map((category) => (
                                        <TabsTrigger
                                            key={category.id}
                                            value={category.id}
                                            className={cn(
                                                'rounded-md px-4 py-2 text-sm font-medium min-w-[120px] whitespace-nowrap',
                                                'transition-all duration-200',
                                                'data-[state=active]:bg-primary data-[state=active]:text-white data-[state=active]:shadow-md',
                                                'data-[state=inactive]:bg-white data-[state=inactive]:border data-[state=inactive]:border-gray-200 data-[state=inactive]:shadow-sm'
                                            )}>
                                            {category.label}
                                        </TabsTrigger>
                                    ))}
                                </TabsList>
                            </div>

                            <div className="absolute left-0 top-0 bottom-0 w-4 bg-gradient-to-r from-white to-transparent pointer-events-none" />
                            <div className="absolute right-0 top-0 bottom-0 w-4 bg-gradient-to-l from-white to-transparent pointer-events-none" />
                        </div>
                    </div>

                    {categories.map((category) => (
                        <TabsContent
                            key={category.id}
                            value={category.id}
                            className="mt-0">
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6 lg:gap-8">
                                {products[category.id]?.map((product) => (
                                    <ProductCard
                                        key={product.id}
                                        product={product}
                                    />
                                ))}
                            </div>
                        </TabsContent>
                    ))}
                </Tabs>
            </div>
        </section>
    )
}

export default Bestsellers
