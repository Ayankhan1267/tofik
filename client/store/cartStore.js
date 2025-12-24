import { create } from 'zustand'
import { persist } from 'zustand/middleware'

const useCartStore = create(
    persist(
        (set, get) => ({
            items: [],
            totalItems: 0,
            totalPrice: 0,
            isCartOpen: false,
            // Coupon state
            appliedCoupon: null,
            couponDiscount: 0,
            couponCode: '',
            // Payment method state
            paymentMethod: 'cod',
            addToCart: (product) => {
                const { items } = get()
                
                // Find existing item with same id, size, and variant
                const existingItem = items.find(
                    (item) => 
                        item.id === product.id && 
                        item.selectedSize === product.selectedSize && 
                        item.variantId === product.variantId
                )

                if (existingItem) {
                    // If item exists, ADD the new quantity to existing quantity
                    set((state) => ({
                        items: state.items.map((item) =>
                            item.id === product.id && 
                            item.selectedSize === product.selectedSize && 
                            item.variantId === product.variantId
                                ? { 
                                    ...item, 
                                    quantity: item.quantity + (product.quantity || 1)
                                  }
                                : item
                        )
                    }))
                } else {
                    // If new item, add with provided quantity
                    set((state) => ({
                        items: [...state.items, { ...product, quantity: product.quantity || 1 }]
                    }))
                }

                // Recalculate totals
                get().calculateTotals()
            },

            buyNow: (product) => {
                set({
                    items: [{ ...product, quantity: 1 }],
                    isCartOpen: true
                })
                get().calculateTotals()
            },

            setCartOpen: (isOpen) => {
                set({ isCartOpen: isOpen })
            },

            removeFromCart: (productId, selectedSize, variantId) => {
                set((state) => ({
                    items: state.items.filter(
                        (item) => !(item.id === productId && item.selectedSize === selectedSize && item.variantId === variantId)
                    )
                }))
                get().calculateTotals()
            },

            updateQuantity: (productId, selectedSize, variantId, quantity) => {
                if (quantity <= 0) {
                    get().removeFromCart(productId, selectedSize, variantId)
                    return
                }

                set((state) => ({
                    items: state.items.map((item) =>
                        item.id === productId && 
                        item.selectedSize === selectedSize && 
                        item.variantId === variantId
                            ? { ...item, quantity }
                            : item
                    )
                }))
                get().calculateTotals()
            },

            clearCart: () => {
                set({
                    items: [],
                    totalItems: 0,
                    totalPrice: 0,
                    appliedCoupon: null,
                    couponDiscount: 0,
                    couponCode: '',
                    paymentMethod: 'razorpay'
                })
            },

            // Payment method methods
            setPaymentMethod: (method) => {
                set({ paymentMethod: method })
            },

            // Coupon methods
            applyCoupon: (couponData, displayDiscount) => {
                // Add the displayDiscount to the coupon object before storing
                const couponWithDisplay = {
                    ...couponData.coupon,
                    ...(displayDiscount && { displayDiscount }),
                }

                set({
                    appliedCoupon: couponWithDisplay,
                    couponDiscount: couponData.discountAmount || couponData.savings || 0,
                    couponCode: couponData.coupon.code,
                })
            },

            removeCoupon: () => {
                set({
                    appliedCoupon: null,
                    couponDiscount: 0,
                    couponCode: ''
                })
            },

            calculateTotals: () => {
                const { items } = get()
                const totalItems = items.reduce((sum, item) => sum + item.quantity, 0)
                const totalPrice = items.reduce((sum, item) => sum + (item.price * item.quantity), 0)
                set({ totalItems, totalPrice })
            },

            // Get final total after discount
            getFinalTotal: () => {
                const { totalPrice, couponDiscount, paymentMethod } = get()
                const subtotal = totalPrice - couponDiscount
                const shipping = subtotal >= 499 ? 0 : 50

                // No COD charges - backend doesn't apply any
                const codCharges = 0

                return {
                    subtotal,
                    shipping,
                    codCharges,
                    finalTotal: subtotal + shipping + codCharges,
                    couponDiscount
                }
            }
        }),
        {
            name: 'cart-storage',
            partialize: (state) => ({
                items: state.items,
                totalItems: state.totalItems,
                totalPrice: state.totalPrice,
                appliedCoupon: state.appliedCoupon,
                couponDiscount: state.couponDiscount,
                couponCode: state.couponCode,
                paymentMethod: state.paymentMethod
            })
        }
    )
)

export default useCartStore

