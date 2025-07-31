'use client'

import { Button } from '@/components/ui/button'
import Link from 'next/link'

const PrivacyPolicy = () => {
    return (
        <div className="min-h-screen bg-gray-50">
            {/* Header */}
            <div className="bg-white shadow-sm border-b">
                <div className="max-w-4xl mx-auto px-4 py-6">
                    <h1 className="text-3xl font-bold text-gray-900">Privacy Policy</h1>
                    <p className="text-gray-600 mt-2">Effective Date: 29 July 2025</p>
                </div>
            </div>

            {/* Content */}
            <div className="max-w-4xl mx-auto px-4 py-8">
                <div className="bg-white rounded-lg shadow-sm p-8 space-y-8">
                    {/* Introduction */}
                    <div>
                        <p className="text-gray-700 leading-relaxed">
                            Rabt Naturals ("we", "our", or "us") is committed to protecting your privacy. This Privacy Policy explains how we collect,
                            use, disclose, and safeguard your information when you visit our website, use our mobile application, or interact with us
                            in any other way.
                        </p>
                    </div>

                    {/* Section 1 */}
                    <div>
                        <h2 className="text-xl font-semibold text-gray-900 mb-4">1. Information We Collect</h2>
                        <p className="text-gray-700 leading-relaxed mb-4">We may collect the following types of information:</p>

                        <div className="space-y-4">
                            <div>
                                <h3 className="text-lg font-medium text-gray-800 mb-2">a. Personal Information</h3>
                                <ul className="text-gray-700 leading-relaxed space-y-2">
                                    <li>• Name, Email Address, Phone Number</li>
                                    <li>• Shipping/Billing Address</li>
                                    <li>• Date of Birth (optional)</li>
                                    <li>• Skin Type or Preferences (via AI/skin quiz)</li>
                                </ul>
                            </div>

                            <div>
                                <h3 className="text-lg font-medium text-gray-800 mb-2">b. Payment Information</h3>
                                <ul className="text-gray-700 leading-relaxed space-y-2">
                                    <li>
                                        • Payment details (processed securely via third-party gateways like Razorpay/Paytm/UPI; we do not store your
                                        card details)
                                    </li>
                                </ul>
                            </div>

                            <div>
                                <h3 className="text-lg font-medium text-gray-800 mb-2">c. Device & Usage Information</h3>
                                <ul className="text-gray-700 leading-relaxed space-y-2">
                                    <li>• IP Address, Device Type, Browser, Pages Visited</li>
                                    <li>• Cookies and Tracking Technologies (to improve user experience)</li>
                                </ul>
                            </div>
                        </div>
                    </div>

                    {/* Section 2 */}
                    <div>
                        <h2 className="text-xl font-semibold text-gray-900 mb-4">2. How We Use Your Information</h2>
                        <p className="text-gray-700 leading-relaxed mb-3">We use your information to:</p>
                        <ul className="text-gray-700 leading-relaxed space-y-2">
                            <li>• Process and fulfill orders</li>
                            <li>• Provide personalized skincare recommendations</li>
                            <li>• Send important updates, order confirmations, and reminders</li>
                            <li>• Improve our products, website, and customer experience</li>
                            <li>• Communicate promotions, offers, and brand news</li>
                            <li>• Prevent fraudulent transactions</li>
                        </ul>
                    </div>

                    {/* Section 3 */}
                    <div>
                        <h2 className="text-xl font-semibold text-gray-900 mb-4">3. Sharing Your Information</h2>
                        <p className="text-gray-700 leading-relaxed mb-3">We never sell your personal data. However, we may share it with:</p>
                        <ul className="text-gray-700 leading-relaxed space-y-2">
                            <li>• Trusted service providers (payment gateways, logistics partners, etc.)</li>
                            <li>• Legal authorities, if required for compliance</li>
                            <li>• Analytics tools (like Google Analytics or Meta Pixel) for internal insights</li>
                        </ul>
                    </div>

                    {/* Section 4 */}
                    <div>
                        <h2 className="text-xl font-semibold text-gray-900 mb-4">4. Your Rights & Choices</h2>
                        <p className="text-gray-700 leading-relaxed mb-3">You have the right to:</p>
                        <ul className="text-gray-700 leading-relaxed space-y-2">
                            <li>• Access, update, or delete your personal information</li>
                            <li>• Opt-out of marketing emails or WhatsApp messages</li>
                            <li>• Disable cookies from browser settings</li>
                        </ul>
                        <p className="text-gray-700 leading-relaxed mt-3">
                            To exercise your rights, email us at: <span className="font-medium text-blue-600">support@rabtnaturals.in</span>
                        </p>
                    </div>

                    {/* Section 5 */}
                    <div>
                        <h2 className="text-xl font-semibold text-gray-900 mb-4">5. Data Security</h2>
                        <p className="text-gray-700 leading-relaxed">
                            We implement industry-standard security measures to protect your data, including SSL encryption, secure servers, and
                            limited access protocols.
                        </p>
                    </div>

                    {/* Section 6 */}
                    <div>
                        <h2 className="text-xl font-semibold text-gray-900 mb-4">6. Children's Privacy</h2>
                        <p className="text-gray-700 leading-relaxed">
                            Our services are not intended for individuals under the age of 13. We do not knowingly collect data from children.
                        </p>
                    </div>

                    {/* Section 7 */}
                    <div>
                        <h2 className="text-xl font-semibold text-gray-900 mb-4">7. Updates to This Policy</h2>
                        <p className="text-gray-700 leading-relaxed">
                            We may update this policy from time to time. The updated version will be posted on this page with the revised date.
                        </p>
                    </div>

                    {/* Contact Section */}
                    <div className="bg-gray-50 rounded-lg p-6">
                        <h2 className="text-xl font-semibold text-gray-900 mb-4">8. Contact Us</h2>
                        <p className="text-gray-700 mb-4">If you have concerns about our Privacy Policy, feel free to contact us at:</p>
                        <div className="space-y-3">
                            <div className="flex items-center gap-3">
                                <span className="text-gray-700 font-medium">support@rabtnaturals.in</span>
                            </div>
                            <div className="flex items-center gap-3">
                                <span className="text-gray-700 font-medium">+91-9755535872 (WhatsApp)</span>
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

export default PrivacyPolicy
