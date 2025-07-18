/**
 * Razorpay Service for handling payments
 */

import { tokenManager } from '../lib/api'

// Load Razorpay script dynamically
const loadRazorpayScript = () => {
    return new Promise((resolve) => {
        // Check if Razorpay script is already loaded
        if (window.Razorpay) {
            resolve(true)
            return
        }

        const script = document.createElement('script')
        script.src = 'https://checkout.razorpay.com/v1/checkout.js'
        script.onload = () => {
            resolve(true)
        }
        script.onerror = () => {
            resolve(false)
        }
        document.body.appendChild(script)
    })
}

export const razorpayService = {
    /**
     * Initialize and open Razorpay payment modal
     * @param {Object} options - Payment options
     * @param {string} options.orderId - Razorpay order ID
     * @param {number} options.amount - Amount in paise
     * @param {string} options.currency - Currency (default: INR)
     * @param {string} options.orderNumber - Internal order number
     * @param {Object} options.customer - Customer details
     * @param {Function} options.onSuccess - Success callback
     * @param {Function} options.onError - Error callback
     * @param {Function} options.onDismiss - Modal dismiss callback
     */
    initiatePayment: async (options) => {
        try {
            // Store current auth token to preserve it during payment
            const currentToken = tokenManager.getToken()
            console.log('🔐 Preserving auth token for payment:', currentToken ? 'Present' : 'Missing')

            // Load Razorpay script
            const isLoaded = await loadRazorpayScript()
            if (!isLoaded) {
                throw new Error('Failed to load Razorpay script')
            }

            // Validate required options
            if (!options.orderId) {
                throw new Error('Razorpay order ID is required')
            }
            if (!options.amount) {
                throw new Error('Amount is required')
            }
            if (!options.customer?.name) {
                throw new Error('Customer name is required')
            }
            if (!options.customer?.email && !options.customer?.contact) {
                throw new Error('Customer email or contact is required')
            }

            // Razorpay configuration
            const razorpayOptions = {
                key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
                amount: options.amount,
                currency: options.currency || 'INR',
                name: 'Rabt Naturals',
                description: `Order #${options.orderNumber || options.orderId}`,
                order_id: options.orderId,
                image: '/images/logo.png', // Your logo URL
                prefill: {
                    name: options.customer.name,
                    email: options.customer.email || '',
                    contact: options.customer.contact || ''
                },
                theme: {
                    color: '#000000' // Your brand color
                },
                modal: {
                    ondismiss: () => {
                        console.log('💳 Payment modal dismissed')
                        // Ensure token is preserved after modal dismissal
                        if (currentToken && !tokenManager.getToken()) {
                            console.log('🔐 Restoring auth token after modal dismissal')
                            tokenManager.setToken(currentToken)
                        }
                        if (options.onDismiss) {
                            options.onDismiss()
                        }
                    }
                },
                handler: (response) => {
                    console.log('✅ Payment successful:', response)
                    // Ensure token is preserved after successful payment
                    if (currentToken && !tokenManager.getToken()) {
                        console.log('🔐 Restoring auth token after successful payment')
                        tokenManager.setToken(currentToken)
                    }
                    if (options.onSuccess) {
                        options.onSuccess({
                            razorpayPaymentId: response.razorpay_payment_id,
                            razorpayOrderId: response.razorpay_order_id,
                            razorpaySignature: response.razorpay_signature
                        })
                    }
                }
            }

            // Create Razorpay instance and open payment modal
            const rzp = new window.Razorpay(razorpayOptions)

            // Handle payment failure
            rzp.on('payment.failed', (response) => {
                console.error('❌ Payment failed:', response.error)
                // Ensure token is preserved after payment failure
                if (currentToken && !tokenManager.getToken()) {
                    console.log('🔐 Restoring auth token after payment failure')
                    tokenManager.setToken(currentToken)
                }
                if (options.onError) {
                    options.onError({
                        code: response.error.code,
                        description: response.error.description,
                        source: response.error.source,
                        step: response.error.step,
                        reason: response.error.reason
                    })
                }
            })

            // Open payment modal
            rzp.open()
        } catch (error) {
            console.error('❌ Error initiating payment:', error)
            if (options.onError) {
                options.onError({
                    description: error.message || 'Failed to initiate payment'
                })
            }
            throw error
        }
    },

    /**
     * Validate payment response
     * @param {Object} paymentResponse - Response from Razorpay
     * @returns {boolean} - True if valid
     */
    validatePaymentResponse: (paymentResponse) => {
        return !!(paymentResponse.razorpayPaymentId && paymentResponse.razorpayOrderId && paymentResponse.razorpaySignature)
    }
}
