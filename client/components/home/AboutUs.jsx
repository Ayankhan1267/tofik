'use client'

import Image from 'next/image'
import { FileText, Star, Brain, Leaf } from 'lucide-react'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'

const AboutUs = () => {
    const accordionData = [
        {
            id: 'description',
            title: 'Description',
            icon: FileText,
            iconColor: 'text-[#D4F2F4]0',
            content: (
                <div className="space-y-3 text-gray-600">
                    <p>
                        Rabt Naturals is committed to providing premium skincare solutions that harness the power of nature. Our products are
                        carefully formulated with the finest natural ingredients to deliver exceptional results for all skin types.
                    </p>
                </div>
            )
        },
        {
            id: 'reviews',
            title: 'Reviews',
            icon: Star,
            iconColor: 'text-[#D4F2F4]0',
            content: (
                <div className="space-y-4">
                    <div className="bg-gray-50 p-4 rounded-lg">
                        <div className="flex items-center gap-2 mb-2">
                            <div className="flex text-yellow-400">{'★'.repeat(5)}</div>
                            <span className="font-medium text-gray-900">Sarah M.</span>
                        </div>
                        <p className="text-gray-600 text-sm">
                            "Absolutely love the products! My skin has never felt better. The natural ingredients really make a difference."
                        </p>
                    </div>
                </div>
            )
        },
        {
            id: 'ai-analysis',
            title: 'Ai Skin Analysis',
            icon: Brain,
            iconColor: 'text-[#D4F2F4]0',
            content: (
                <div className="space-y-3 text-gray-600">
                    <p>
                        Our advanced AI-powered skin analysis technology helps you discover the perfect skincare routine tailored to your unique skin
                        needs.
                    </p>
                    <ul className="list-disc list-inside space-y-1 text-sm">
                        <li>Personalized product recommendations</li>
                        <li>Skin type identification</li>
                        <li>Concern-specific solutions</li>
                        <li>Progress tracking over time</li>
                    </ul>
                </div>
            )
        },
        {
            id: 'ingredients',
            title: 'Ingredient',
            icon: Leaf,
            iconColor: 'text-[#D4F2F4]0',
            content: (
                <div className="space-y-3">
                    <div className="grid grid-cols-1 gap-3">
                        <div className="flex items-start gap-3">
                            <div className="w-2 h-2 bg-primary rounded-full mt-2 flex-shrink-0"></div>
                            <span className="text-gray-700 text-sm">Lorem ipsum dolor sit amet consectetur.</span>
                        </div>
                        <div className="flex items-start gap-3">
                            <div className="w-2 h-2 bg-primary rounded-full mt-2 flex-shrink-0"></div>
                            <span className="text-gray-700 text-sm">Lorem ipsum dolor sit amet consectetur.</span>
                        </div>
                    </div>
                </div>
            )
        }
    ]

    return (
        <section className="py-12 sm:py-16 lg:py-20 bg-white">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="grid lg:grid-cols-3 gap-12 lg:gap-16 items-center">
                    <div className="lg:col-span-1 space-y-6">
                        <div>
                            <h2 className="text-4xl lg:text-4xl font-medium  text-gray-900 leading-tight">
                                All About
                                <br />
                                Rabt
                                <br />
                                Naturals
                            </h2>
                        </div>

                        <p className="text-gray-600 text-lg font-light leading-relaxed">
                            Lorem ipsum dolor sit amet consectetur. Nisl bibendum duis turpis nibh nunc nibh euismod hac nunc.
                        </p>

                        <button className="bg-primary hover:primary/90 text-white px-8 py-3 rounded-full font-semibold transition-all duration-200 hover:scale-105 hover:shadow-lg">
                            Shop Now
                        </button>
                    </div>

                    <div className="lg:col-span-1 flex justify-center">
                        <div className="relative w-full max-w-xs sm:max-w-sm">
                            <div className="relative w-full aspect-[3/4] bg-gradient-to-br from-orange-400 to-orange-500 rounded-3xl overflow-hidden">
                                <div className="absolute top-6 left-6 bg-white/90 backdrop-blur-sm text-gray-800 text-sm font-semibold px-4 py-2 rounded-full">
                                    Featured
                                </div>

                                <Image
                                    src="/images/about-us.png"
                                    alt="Featured skincare routine"
                                    fill
                                    className="object-cover"
                                />
                            </div>
                        </div>
                    </div>

                    <div className="lg:col-span-1">
                        <Accordion
                            type="single"
                            collapsible
                            defaultValue="ingredients"
                            className="w-full space-y-4">
                            {accordionData.map((item) => (
                                <AccordionItem
                                    key={item.id}
                                    value={item.id}
                                    className="border-b">
                                    <AccordionTrigger className="hover:no-underline px-6 py-4">
                                        <div className="flex items-center gap-3">
                                            <item.icon className={`w-5 h-5 ${item.iconColor}`} />
                                            <span className="text-lg font-medium text-gray-900">{item.title}</span>
                                        </div>
                                    </AccordionTrigger>
                                    <AccordionContent className="px-6 pb-6">{item.content}</AccordionContent>
                                </AccordionItem>
                            ))}
                        </Accordion>
                    </div>
                </div>
            </div>
        </section>
    )
}

export default AboutUs
