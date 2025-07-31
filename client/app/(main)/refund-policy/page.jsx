'use client'

import { Button } from '@/components/ui/button'
import Link from 'next/link'

const RefundPolicy = () => {
    return (
        <div className="min-h-screen bg-gray-50">
            {/* Header */}
            <div className="bg-white shadow-sm border-b">
                <div className="max-w-4xl mx-auto px-4 py-6">
                    <h1 className="text-3xl font-bold text-gray-900">Refund & Return Policy</h1>
                    <p className="text-gray-600 mt-2">Effective Date: 29 July 2025</p>
                </div>
            </div>

            {/* Content */}
            <div className="max-w-4xl mx-auto px-4 py-8">
                <div className="bg-white rounded-lg shadow-sm p-8 space-y-8">
                    {/* Introduction */}
                    <div>
                        <p className="text-gray-700 leading-relaxed">
                            At Rabt Naturals, your satisfaction is our priority. While we work hard to ensure quality in every order, we understand
                            that sometimes things don't go as planned. Here's how refunds, returns, and replacements work at Rabt Naturals:
                        </p>
                    </div>

                    {/* Section 1 */}
                    <div>
                        <h2 className="text-xl font-semibold text-gray-900 mb-4">1. Return Eligibility</h2>
                        <div className="space-y-4">
                            <div>
                                <p className="text-gray-700 font-medium mb-2">We accept returns only in the following cases:</p>
                                <ul className="text-gray-700 leading-relaxed space-y-2">
                                    <li>• You received a damaged, defective, or expired product.</li>
                                    <li>• You received the wrong product.</li>
                                </ul>
                            </div>
                            <div>
                                <p className="text-gray-700 font-medium mb-2">We do not accept returns for:</p>
                                <ul className="text-gray-700 leading-relaxed space-y-2">
                                    <li>• Opened, used, or tampered products</li>
                                    <li>• Products ordered by mistake</li>
                                    <li>• Change of mind after delivery</li>
                                </ul>
                            </div>
                        </div>
                    </div>

                    {/* Section 2 */}
                    <div>
                        <h2 className="text-xl font-semibold text-gray-900 mb-4">2. Time Window for Return/Replacement</h2>
                        <ul className="text-gray-700 leading-relaxed space-y-2">
                            <li>• You must raise a return or refund request within 48 hours of delivery.</li>
                            <li>• Send an email to support@rabtnaturals.in or WhatsApp us at +91-9755535872 with:</li>
                        </ul>
                        <div className="ml-6 mt-2 space-y-1">
                            <p className="text-gray-700">○ Order ID</p>
                            <p className="text-gray-700">○ Product pictures (outer packaging, product, invoice)</p>
                            <p className="text-gray-700">○ Reason for return</p>
                        </div>
                    </div>

                    {/* Section 3 */}
                    <div>
                        <h2 className="text-xl font-semibold text-gray-900 mb-4">3. Refund Process</h2>
                        <p className="text-gray-700 font-medium mb-2">If approved:</p>
                        <ul className="text-gray-700 leading-relaxed space-y-2">
                            <li>• Prepaid Orders: Refund will be processed to your original payment method within 5–7 working days.</li>
                            <li>• COD Orders: Refund will be initiated via bank transfer (details will be collected) or UPI.</li>
                        </ul>
                        <p className="text-gray-700 leading-relaxed mt-3">
                            You can also choose to get a replacement or store credit coupon of the same value.
                        </p>
                    </div>

                    {/* Section 4 */}
                    <div>
                        <h2 className="text-xl font-semibold text-gray-900 mb-4">4. Product Pickup</h2>
                        <p className="text-gray-700 font-medium mb-2">In eligible cases:</p>
                        <ul className="text-gray-700 leading-relaxed space-y-2">
                            <li>• Our courier partner will attempt pickup of the item within 2–4 working days.</li>
                            <li>• Returned product must be in original condition (unused and with all labels/packaging intact).</li>
                            <li>• In rare cases, we may ask you to self-ship the product and reimburse the courier charges.</li>
                        </ul>
                    </div>

                    {/* Section 5 */}
                    <div>
                        <h2 className="text-xl font-semibold text-gray-900 mb-4">5. Order Cancellations</h2>
                        <ul className="text-gray-700 leading-relaxed space-y-2">
                            <li>• Orders can be cancelled only before they are shipped.</li>
                            <li>• Once shipped, the order cannot be cancelled or refunded unless it meets the return conditions above.</li>
                        </ul>
                    </div>

                    {/* Section 6 */}
                    <div>
                        <h2 className="text-xl font-semibold text-gray-900 mb-4">6. Important Notes</h2>
                        <ul className="text-gray-700 leading-relaxed space-y-2">
                            <li>• Refunds will not be issued if the product is found used, damaged by customer, or returned without approval.</li>
                            <li>• We reserve the right to reject refund claims that do not meet our policy terms.</li>
                        </ul>
                    </div>

                    {/* Contact Section */}
                    <div className="bg-gray-50 rounded-lg p-6">
                        <h2 className="text-xl font-semibold text-gray-900 mb-4">7. Need Help?</h2>
                        <p className="text-gray-700 mb-4">For any queries regarding refunds and returns, we're just a message away:</p>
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

export default RefundPolicy
