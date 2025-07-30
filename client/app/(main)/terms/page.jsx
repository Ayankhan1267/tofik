'use client'

import { Button } from '@/components/ui/button'
import Link from 'next/link'

const TermsAndConditions = () => {
    return (
        <div className="min-h-screen bg-gray-50">
            {/* Header */}
            <div className="bg-white shadow-sm border-b">
                <div className="max-w-4xl mx-auto px-4 py-6">
                    <h1 className="text-3xl font-bold text-gray-900">Terms & Conditions</h1>
                    <p className="text-gray-600 mt-2">Effective Date: 29 July 2025</p>
                </div>
            </div>

            {/* Content */}
            <div className="max-w-4xl mx-auto px-4 py-8">
                <div className="bg-white rounded-lg shadow-sm p-8 space-y-8">
                    {/* Introduction */}
                    <div>
                        <p className="text-gray-700 leading-relaxed">
                            Welcome to Rabt Naturals. By accessing, browsing, or purchasing from our website/app, you agree to comply with and be
                            bound by the following Terms and Conditions. Please read them carefully before using our services.
                        </p>
                    </div>

                    {/* Section 1 */}
                    <div>
                        <h2 className="text-xl font-semibold text-gray-900 mb-4">1. Acceptance of Terms</h2>
                        <p className="text-gray-700 leading-relaxed">
                            By using our website or placing an order, you confirm that you are at least 18 years old and legally capable of entering
                            into a binding contract. If you do not agree to these terms, please refrain from using our platform.
                        </p>
                    </div>

                    {/* Section 2 */}
                    <div>
                        <h2 className="text-xl font-semibold text-gray-900 mb-4">2. Products & Services</h2>
                        <ul className="text-gray-700 leading-relaxed space-y-2">
                            <li>• All our products are manufactured with care and are suitable for topical use only (unless otherwise stated).</li>
                            <li>• Product details, pricing, and availability are subject to change without notice.</li>
                            <li>• Results may vary based on individual skin types and conditions. Always do a patch test before full use.</li>
                        </ul>
                    </div>

                    {/* Section 3 */}
                    <div>
                        <h2 className="text-xl font-semibold text-gray-900 mb-4">3. Orders & Payments</h2>
                        <ul className="text-gray-700 leading-relaxed space-y-2">
                            <li>• Orders are confirmed only after successful payment (for prepaid orders).</li>
                            <li>• Cash on Delivery (COD) is available with a nominal fee.</li>
                            <li>• Rabt Naturals reserves the right to cancel any suspicious or fraudulent order without notice.</li>
                        </ul>
                    </div>

                    {/* Section 4 */}
                    <div>
                        <h2 className="text-xl font-semibold text-gray-900 mb-4">4. Pricing & Taxes</h2>
                        <ul className="text-gray-700 leading-relaxed space-y-2">
                            <li>• All prices listed are in INR (₹) and inclusive of applicable GST.</li>
                            <li>• Final billing amount may include shipping charges, COD fee, or discounts (if applicable).</li>
                        </ul>
                    </div>

                    {/* Section 5 */}
                    <div>
                        <h2 className="text-xl font-semibold text-gray-900 mb-4">5. Shipping & Delivery</h2>
                        <ul className="text-gray-700 leading-relaxed space-y-2">
                            <li>• Orders are dispatched within 1–2 business days and delivered within 3–7 working days.</li>
                            <li>• Delivery delays may occur due to unforeseen circumstances or during peak seasons.</li>
                            <li>• Full details are available in our Shipping Policy.</li>
                        </ul>
                    </div>

                    {/* Section 6 */}
                    <div>
                        <h2 className="text-xl font-semibold text-gray-900 mb-4">6. Returns & Refunds</h2>
                        <ul className="text-gray-700 leading-relaxed space-y-2">
                            <li>• Returns are accepted only for damaged, defective, or incorrect items within 48 hours of delivery.</li>
                            <li>• No returns are accepted for opened, used, or wrongly ordered items.</li>
                            <li>• Detailed policy available on our Refund Policy page.</li>
                        </ul>
                    </div>

                    {/* Section 7 */}
                    <div>
                        <h2 className="text-xl font-semibold text-gray-900 mb-4">7. Intellectual Property</h2>
                        <ul className="text-gray-700 leading-relaxed space-y-2">
                            <li>
                                • All content on the site — including brand name, logo, product names, text, graphics, videos, and images — is the
                                intellectual property of Rabt Naturals and protected under applicable laws.
                            </li>
                            <li>• Unauthorized use, reproduction, or distribution is strictly prohibited.</li>
                        </ul>
                    </div>

                    {/* Section 8 */}
                    <div>
                        <h2 className="text-xl font-semibold text-gray-900 mb-4">8. Limitation of Liability</h2>
                        <ul className="text-gray-700 leading-relaxed space-y-2">
                            <li>
                                • Rabt Naturals shall not be held liable for any indirect, incidental, or consequential damages arising from the use
                                of our products or website.
                            </li>
                            <li>• Our maximum liability shall not exceed the total value of the product purchased.</li>
                        </ul>
                    </div>

                    {/* Section 9 */}
                    <div>
                        <h2 className="text-xl font-semibold text-gray-900 mb-4">9. User Conduct</h2>
                        <p className="text-gray-700 leading-relaxed mb-3">You agree not to:</p>
                        <ul className="text-gray-700 leading-relaxed space-y-2">
                            <li>• Use the site for unlawful purposes</li>
                            <li>• Upload false, misleading, or harmful content</li>
                            <li>• Interfere with the functioning of the website</li>
                        </ul>
                        <p className="text-gray-700 leading-relaxed mt-3">We reserve the right to block users who violate these terms.</p>
                    </div>

                    {/* Section 10 */}
                    <div>
                        <h2 className="text-xl font-semibold text-gray-900 mb-4">10. Privacy</h2>
                        <p className="text-gray-700 leading-relaxed">
                            Your use of the site is also governed by our Privacy Policy, which outlines how we collect, use, and protect your data.
                        </p>
                    </div>

                    {/* Section 11 */}
                    <div>
                        <h2 className="text-xl font-semibold text-gray-900 mb-4">11. Governing Law</h2>
                        <p className="text-gray-700 leading-relaxed">
                            These terms are governed by the laws of India. Any disputes shall be subject to the exclusive jurisdiction of the courts
                            of [Your City, e.g., Delhi/Mumbai].
                        </p>
                    </div>

                    {/* Section 12 */}
                    <div>
                        <h2 className="text-xl font-semibold text-gray-900 mb-4">12. Changes to Terms</h2>
                        <p className="text-gray-700 leading-relaxed">
                            We may update these Terms & Conditions from time to time. Continued use of the website means you accept those changes.
                        </p>
                    </div>

                    {/* Contact Section */}
                    <div className="bg-gray-50 rounded-lg p-6">
                        <h2 className="text-xl font-semibold text-gray-900 mb-4">Contact Us</h2>
                        <p className="text-gray-700 mb-4">For any queries regarding these Terms, reach out to:</p>
                        <div className="space-y-3">
                            <div className="flex items-center gap-3">
                                <span className="text-gray-700 font-medium">support@rabtnaturals.in</span>
                            </div>
                            <div className="flex items-center gap-3">
                                <span className="text-gray-700 font-medium">+91-74000701267</span>
                            </div>
                        </div>
                    </div>

                    {/* Back to Home Button */}
                    <div className="flex justify-center pt-6">
                        <Link href="/">
                            <Button className="bg-[#003D40] hover:bg-[#002D30] text-white">Back to Home</Button>
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default TermsAndConditions
