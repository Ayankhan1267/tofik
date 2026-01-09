'use client'

import { Button } from '@/components/ui/button'
import Link from 'next/link'
import Image from 'next/image'

const AboutUs = () => {
    return (
        <div className="min-h-screen bg-gray-50">
            {/* Header */}
            <div className="bg-white shadow-sm border-b">
                <div className="max-w-4xl mx-auto px-4 py-6">
                    
                    <h1 className="text-3xl font-bold text-gray-900">About Us</h1>
                    <p className="text-gray-600 mt-2">Rabt Naturals – Where Nature Bonds with Skin</p>
                </div>
            </div>

            {/* Hero Section */}
            <div className="bg-gradient-to-br from-[#003D40] to-[#002D30] text-white py-16">
                <div className="max-w-4xl mx-auto px-4 text-center">
                    <div className="mb-8">
                        <Image
                            src="/images/logo.png"
                            alt="Rabt Naturals Logo"
                            width={120}
                            height={120}
                            className="mx-auto mb-6"
                        />
                    </div>
                    <h2 className="text-4xl font-bold mb-6">Where Nature Bonds with Skin</h2>
                    <p className="text-xl text-gray-200 leading-relaxed max-w-3xl mx-auto">
                        At Rabt Naturals, we believe that skincare should be as pure, honest, and rooted as our traditions. Born from the idea of
                        "Rabt" — a bond — our mission is to reconnect you with the power of nature through skincare that speaks your language.
                    </p>
                </div>
            </div>

            {/* Content */}
            <div className="max-w-4xl mx-auto px-4 py-16">
                <div className="space-y-16">
                    {/* Mission Section */}
                    <div className="bg-white rounded-lg shadow-sm p-8">
                        <h3 className="text-2xl font-semibold text-gray-900 mb-6">Our Mission</h3>
                        <p className="text-gray-700 leading-relaxed text-lg">
                            Crafted with love and backed by science, each Rabt product is made using the natural goodness of pulses, grains, and
                            Ayurvedic wisdom. We don't just create skincare — we create a ritual of self-love, personalization, and trust.
                        </p>
                    </div>

                    {/* Ingredients Section */}
                    <div className="bg-white rounded-lg shadow-sm p-8">
                        <h3 className="text-2xl font-semibold text-gray-900 mb-6">Natural Ingredients</h3>
                        <p className="text-gray-700 leading-relaxed text-lg mb-6">
                            From kitchen-inspired ingredients like masoor, moong, and oats, to innovative blends with niacinamide, vitamin C, and
                            green tea, every formula is developed to suit real Indian skin and real lifestyles. Our clean formulations are free from
                            harsh chemicals, and made for visible results with gentle care.
                        </p>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="bg-gray-50 rounded-lg p-6">
                                <h4 className="font-semibold text-gray-800 mb-3 text-lg">Traditional Ingredients</h4>
                                <p className="text-gray-600">Masoor, Moong, Oats, and Ayurvedic wisdom</p>
                            </div>
                            <div className="bg-gray-50 rounded-lg p-6">
                                <h4 className="font-semibold text-gray-800 mb-3 text-lg">Modern Science</h4>
                                <p className="text-gray-600">Niacinamide, Vitamin C, Green Tea extracts</p>
                            </div>
                        </div>
                    </div>

                    {/* What Sets Us Apart */}
                    <div className="bg-white rounded-lg shadow-sm p-8">
                        <h3 className="text-2xl font-semibold text-gray-900 mb-8">What Sets Us Apart</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            <div className="space-y-4">
                                <div className="border-l-4 border-blue-500 pl-4">
                                    <h4 className="font-semibold text-gray-800 mb-2 text-lg">Personalized Skincare</h4>
                                    <p className="text-gray-600">Tailored routines by trained skin stylists</p>
                                </div>
                                <div className="border-l-4 border-green-500 pl-4">
                                    <h4 className="font-semibold text-gray-800 mb-2 text-lg">AI-Powered Analysis</h4>
                                    <p className="text-gray-600">Smart reminders that keep your glow on track</p>
                                </div>
                            </div>
                            <div className="space-y-4">
                                <div className="border-l-4 border-orange-500 pl-4">
                                    <h4 className="font-semibold text-gray-800 mb-2 text-lg">Transparent Ingredients</h4>
                                    <p className="text-gray-600">Backed by traditional wisdom and modern science</p>
                                </div>
                                <div className="border-l-4 border-red-500 pl-4">
                                    <h4 className="font-semibold text-gray-800 mb-2 text-lg">Made for India</h4>
                                    <p className="text-gray-600">For Indian skin, weather, and values</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Call to Action */}
                    <div className="bg-gradient-to-r from-[#003D40] to-[#002D30] rounded-lg p-8 text-center text-white">
                        <h3 className="text-2xl font-semibold mb-4">Your Skin Has a Story</h3>
                        <p className="text-gray-200 mb-6 text-lg">
                            Whether you're just starting your skincare journey or looking to switch to something that feels real, Rabt is here to bond
                            with you — naturally, deeply, and truly.
                        </p>
                        <p className="text-xl font-medium text-[#D4F2F4] mb-6">Let nature write it beautifully.</p>
                        <div className="flex flex-col sm:flex-row gap-4 justify-center">
                            <Link href="/products">
                                <Button className="bg-white text-[#003D40] hover:bg-gray-100 px-8 py-3">Explore Products</Button>
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default AboutUs
