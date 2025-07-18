import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { razorpayService } from '../services/razorpayService'
import { useCreateOrder, useVerifyPayment } from './useOrders'
import useUserStore from '../store/userStore'

/**
 * Custom hook for handling the complete payment flow
 * @returns {Object} Payment methods and state
 */
export const usePayment = () => {
    const router = useRouter()
    const { user } = useUserStore()
    const [isProcessing, setIsProcessing] = useState(false)
    const [currentOrder, setCurrentOrder] = useState(null)

    const createOrderMutation = useCreateOrder()
    const verifyPaymentMutation = useVerifyPayment()

    /**
     * Process payment - handles order creation and payment initiation
     * @param {Object} orderData - Order data for creation
     * @param {Object} options - Additional options
     */
    const processPayment = async (orderData, options = {}) => {
        if (isProcessing) {
            toast.warning('Payment is already in progress')
            return
        }

        try {
            setIsProcessing(true)

            // Step 1: Create order
            console.log('🚀 Creating order...')
            const orderResponse = await createOrderMutation.mutateAsync(orderData)

            if (!orderResponse?.data) {
                throw new Error('Invalid order response')
            }

            const { order, razorpayOrder } = orderResponse.data
            setCurrentOrder(order)

            console.log('user', user)

            console.log('🚀 Razorpay order:', razorpayOrder)

            if (!razorpayOrder?.order) {
                throw new Error('Razorpay order not found in response')
            }

            // Step 2: Prepare customer data
            const customerData = {
                name: user?.firstName || '',
                email: user?.email || '',
                contact: user?.phoneNumber || ''
            }

            // Step 3: Initiate Razorpay payment
            console.log('💳 Initiating payment...')
            await razorpayService.initiatePayment({
                orderId: razorpayOrder.order.id,
                amount: razorpayOrder.order.amount,
                currency: razorpayOrder.order.currency,
                orderNumber: order.orderNumber,
                customer: customerData,
                onSuccess: (paymentResponse) => {
                    handlePaymentSuccess(order.id, paymentResponse)
                },
                onError: (error) => {
                    handlePaymentError(error)
                },
                onDismiss: () => {
                    handlePaymentDismiss()
                }
            })
        } catch (error) {
            console.error('❌ Payment processing failed:', error)
            setIsProcessing(false)

            const errorMessage = error.message || 'Failed to process payment'
            toast.error('Payment Failed', {
                description: errorMessage
            })

            if (options.onError) {
                options.onError(error)
            }
        }
    }

    /**
     * Handle successful payment
     * @param {string} orderId - Internal order ID
     * @param {Object} paymentResponse - Razorpay payment response
     */
    const handlePaymentSuccess = async (orderId, paymentResponse) => {
        try {
            console.log('✅ Payment successful, verifying...')

            // Verify payment on backend
            const verificationData = {
                orderId: orderId,
                razorpayPaymentId: paymentResponse.razorpayPaymentId,
                razorpaySignature: paymentResponse.razorpaySignature
            }

            await verifyPaymentMutation.mutateAsync(verificationData)

            // Show success message
            toast.success('Payment completed successfully!', {
                description: 'Your order has been confirmed'
            })

            // Redirect to order confirmation page
            router.push(`/order-confirmation?orderId=${orderId}`)
        } catch (error) {
            console.error('❌ Payment verification failed:', error)

            toast.error('Payment Verification Failed', {
                description: 'Please contact support if amount was deducted'
            })
        } finally {
            setIsProcessing(false)
            setCurrentOrder(null)
        }
    }

    /**
     * Handle payment error
     * @param {Object} error - Payment error
     */
    const handlePaymentError = (error) => {
        console.error('❌ Payment failed:', error)
        setIsProcessing(false)
        setCurrentOrder(null)

        toast.error('Payment Failed', {
            description: error.description || 'Please try again'
        })
    }

    /**
     * Handle payment modal dismiss
     */
    const handlePaymentDismiss = () => {
        console.log('⚠️ Payment modal dismissed')
        setIsProcessing(false)

        toast.info('Payment cancelled', {
            description: 'You can complete the payment later from your orders'
        })
    }

    /**
     * Retry payment for an existing order
     * @param {Object} order - Order object with payment details
     */
    const retryPayment = async (order) => {
        if (isProcessing) {
            toast.warning('Payment is already in progress')
            return
        }

        if (!order.payment?.razorpay?.orderId) {
            toast.error('Invalid order data for payment retry')
            return
        }

        try {
            setIsProcessing(true)
            setCurrentOrder(order)

            const customerData = {
                name: order.shippingAddress?.contactName || user?.firstName || '',
                email: user?.email || '',
                contact: order.shippingAddress?.contactPhone || user?.phoneNumber || ''
            }

            await razorpayService.initiatePayment({
                orderId: order.payment.razorpay.orderId,
                amount: order.pricing.total * 100, // Convert to paise
                currency: order.pricing.currency || 'INR',
                orderNumber: order.orderNumber,
                customer: customerData,
                onSuccess: (paymentResponse) => {
                    handlePaymentSuccess(order.id, paymentResponse)
                },
                onError: (error) => {
                    handlePaymentError(error)
                },
                onDismiss: () => {
                    handlePaymentDismiss()
                }
            })
        } catch (error) {
            console.error('❌ Payment retry failed:', error)
            setIsProcessing(false)
            setCurrentOrder(null)

            toast.error('Payment Retry Failed', {
                description: error.message || 'Please try again'
            })
        }
    }

    return {
        processPayment,
        retryPayment,
        isProcessing,
        currentOrder,
        isCreatingOrder: createOrderMutation.isPending,
        isVerifyingPayment: verifyPaymentMutation.isPending
    }
}

export default usePayment
