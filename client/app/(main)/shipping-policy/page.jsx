'use client'

import { Button } from '@/components/ui/button'
import Link from 'next/link'

const ShippingPolicy = () => {
    return (
        <div className="min-h-screen bg-gray-50">
            {/* Header */}
            <div className="bg-white shadow-sm border-b">
                <div className="max-w-4xl mx-auto px-4 py-6">
                    <h1 className="text-3xl font-bold text-gray-900">Shipping Policy</h1>
                    <p className="text-gray-600 mt-2">Effective Date: 29 July 2025</p>
                </div>
            </div>

            {/* Content */}
            <div className="max-w-4xl mx-auto px-4 py-8">
                <div className="bg-white rounded-lg shadow-sm p-8 space-y-8">
                    {/* Introduction */}
                    <div>
                        <p className="text-gray-700 leading-relaxed">
                            Thank you for shopping with Rabt Naturals! We are committed to delivering your order in the fastest, safest, and most
                            reliable way possible. Please read our shipping policy below:
                        </p>
                    </div>

                    {/* Section 1 */}
                    <div>
                        <h2 className="text-xl font-semibold text-gray-900 mb-4">1. Order Processing Time</h2>
                        <ul className="text-gray-700 leading-relaxed space-y-2">
                            <li>• Orders are processed within 24–48 business hours (Monday to Saturday, excluding public holidays).</li>
                            <li>• You will receive an email and/or WhatsApp confirmation once your order is processed and shipped.</li>
                        </ul>
                    </div>

                    {/* Section 2 */}
                    <div>
                        <h2 className="text-xl font-semibold text-gray-900 mb-4">2. Shipping Time & Delivery</h2>
                        <ul className="text-gray-700 leading-relaxed space-y-2">
                            <li>• Standard Delivery: 3–7 business days (depending on your location).</li>
                            <li>• Express Delivery: 1–3 business days (only in selected pin codes, extra charges applicable).</li>
                            <li>• Delivery timelines may vary during sales, festive periods, or due to courier delays.</li>
                        </ul>
                    </div>

                    {/* Section 3 */}
                    <div>
                        <h2 className="text-xl font-semibold text-gray-900 mb-4">3. Shipping Charges</h2>
                        <ul className="text-gray-700 leading-relaxed space-y-2">
                            <li>• Free Shipping on all prepaid orders above ₹499.</li>
                            <li>• A flat shipping fee of ₹49 is charged on orders below ₹499.</li>
                            <li>• COD (Cash on Delivery) is available with an extra charge of ₹40.</li>
                        </ul>
                    </div>

                    {/* Section 4 */}
                    <div>
                        <h2 className="text-xl font-semibold text-gray-900 mb-4">4. Delivery Areas</h2>
                        <p className="text-gray-700 leading-relaxed">
                            We currently deliver across all major cities and towns in India. If your pin code is not serviceable, we will notify you
                            immediately after order placement.
                        </p>
                    </div>

                    {/* Section 5 */}
                    <div>
                        <h2 className="text-xl font-semibold text-gray-900 mb-4">5. Tracking Your Order</h2>
                        <ul className="text-gray-700 leading-relaxed space-y-2">
                            <li>• Once your order is shipped, you will receive a tracking link via SMS/Email/WhatsApp.</li>
                            <li>• You can also track your order under "My Orders" in your account section.</li>
                        </ul>
                    </div>

                    {/* Section 6 */}
                    <div>
                        <h2 className="text-xl font-semibold text-gray-900 mb-4">6. Delays & Delivery Issues</h2>
                        <p className="text-gray-700 leading-relaxed mb-3">
                            We do our best to ensure timely delivery, but we are not liable for delays caused by:
                        </p>
                        <ul className="text-gray-700 leading-relaxed space-y-2">
                            <li>• Incorrect or incomplete shipping address</li>
                            <li>• Natural disasters, strikes, or lockdowns</li>
                            <li>• Courier partner delays</li>
                        </ul>
                        <p className="text-gray-700 leading-relaxed mt-3">
                            In such cases, our team will keep you updated and ensure the issue is resolved at the earliest.
                        </p>
                    </div>

                    {/* Section 7 */}
                    <div>
                        <h2 className="text-xl font-semibold text-gray-900 mb-4">7. Undelivered or Returned Orders</h2>
                        <p className="text-gray-700 leading-relaxed">
                            If your order is returned to us due to non-availability at the address or rejection, we will contact you for re-shipping
                            (additional charges may apply).
                        </p>
                    </div>

                    {/* Contact Section */}
                    <div className="bg-gray-50 rounded-lg p-6">
                        <h2 className="text-xl font-semibold text-gray-900 mb-4">8. Need Help?</h2>
                        <p className="text-gray-700 mb-4">If you have any questions or issues related to shipping, feel free to contact us:</p>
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

export default ShippingPolicy
