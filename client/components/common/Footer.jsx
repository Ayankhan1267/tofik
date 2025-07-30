'use client'

import { useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { Button } from '@/components/ui/button'
import { FaFacebook, FaInstagram } from 'react-icons/fa'

const Footer = () => {
    const [email, setEmail] = useState('')

    const handleSubscribe = (e) => {
        e.preventDefault()
        setEmail('')
    }

    const supportLinks = [
        { name: 'About Us', href: '/about' },
        { name: 'Privacy Policy', href: '/privacy' },
        { name: 'Terms & Conditions', href: '/terms' },
        { name: 'Shipping Policy', href: '/shipping-policy' },
        { name: 'Refund Policy', href: '/refund-policy' }
    ]

    const socialLinks = [
        { name: 'Facebook', icon: <FaFacebook className="w-5 h-5" />, href: 'https://www.facebook.com/rabtnaturals' },
        { name: 'Instagram', icon: <FaInstagram className="w-5 h-5" />, href: 'https://www.instagram.com/rabt_naturals/?hl=en' }
    ]

    return (
        <footer className="bg-[#003D40] text-white mt-20 md:mt-80 pb-16 md:pb-0">
            <div className="relative">
                <div className="absolute -top-50 left-1/2 transform -translate-x-1/2 w-full max-w-5xl mx-auto px-4 hidden md:block">
                    <div className="bg-[#D4F2F4] rounded-[10px] p-0 shadow-lg overflow-hidden">
                        <div className="flex flex-col lg:flex-row">
                            <div className="relative h-0 md:h-[250px] lg:h-auto lg:w-1/3 -ml-4">
                                <Image
                                    src="/images/newsletter-img.png"
                                    alt="Hands with skincare products"
                                    fill
                                    className="hidden md:block object-contain object-center rotate-y-180"
                                />
                            </div>

                            <div className="p-8 lg:p-12 lg:w-2/3">
                                <h3 className="text-2xl font-semibold text-gray-900 mb-4">
                                    Making your beauty routine easier, better, and more fabulous—one email at a time.
                                </h3>
                                <p className="text-gray-600 mb-6 text-md">23% off on your first order just by subscribing to our newsletter</p>

                                <form
                                    onSubmit={handleSubscribe}
                                    className="relative max-w-xl">
                                    <div className="relative max-w-md">
                                        <input
                                            type="email"
                                            value={email}
                                            onChange={(e) => setEmail(e.target.value)}
                                            placeholder="Enter your email"
                                            className="w-full pl-6 pr-32 py-3 rounded-full border-2 border-teal-200 focus:border-[#003D40] focus:outline-none text-gray-700"
                                            required
                                        />
                                        <Button
                                            type="submit"
                                            className="absolute right-2 top-1/2 transform -translate-y-1/2 rounded-full bg-[#003D40] hover:bg-[#002D30]">
                                            Subscribe
                                        </Button>
                                    </div>
                                </form>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="md:pt-32 pb-12">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
                        <div className="lg:col-span-1">
                            <Image
                                src="/images/white-logo.png"
                                alt="Rabt Naturals Logo"
                                width={120}
                                height={120}
                                className="w-32 h-auto"
                            />

                            <p className="text-teal-100 mb-8 leading-relaxed">
                                Where Nature Bonds with Skin. Crafted with love and backed by science, each Rabt product is made using the natural
                                goodness of pulses, grains, and Ayurvedic wisdom.
                            </p>

                            <div className="flex gap-4">
                                {socialLinks.map((social) => (
                                    <Link
                                        key={social.name}
                                        href={social.href}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="w-12 h-12 bg-white/10 rounded-full flex items-center justify-center transition-all duration-200 hover:bg-white/20 hover:scale-110">
                                        {social.icon}
                                    </Link>
                                ))}
                            </div>
                        </div>

                        <div>
                            <h3 className="text-xl font-semibold text-white mb-6">Support</h3>
                            <ul className="space-y-4">
                                {supportLinks.map((link) => (
                                    <li key={link.name}>
                                        <Link
                                            href={link.href}
                                            className="text-teal-100 hover:text-white transition-colors duration-200">
                                            {link.name}
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        </div>

                        <div>
                            <h3 className="text-xl font-semibold text-white mb-6">Contact Us</h3>
                            <div className="space-y-4">
                                <div className="flex items-center gap-3">
                                    <span className="text-teal-100 font-medium">+91-9755535872</span>
                                </div>
                                <div className="flex items-center gap-3">
                                    <span className="text-teal-100 font-medium">support@rabtnaturals.in</span>
                                </div>
                                <div className="flex items-center gap-3">
                                    <span className="text-teal-100 font-medium">+91-74000701267</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="border-t border-teal-700">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
                    <div className="text-center">
                        <p className="text-teal-200">Made with ❣️ by the EasyTechInnovate Team</p>
                        <p className="text-teal-200">© 2025 Rabt Naturals. All rights reserved.</p>
                    </div>
                </div>
            </div>
        </footer>
    )
}

export default Footer

