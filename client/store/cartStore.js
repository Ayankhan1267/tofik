import { create } from 'zustand'
import { persist } from 'zustand/middleware'

const useCartStore = create(
    persist(
        (set, get) => ({
            items: [],
            totalItems: 0,
            totalPrice: 0,
            isCartOpen: false,

            // Coupon
            appliedCoupon: null,
            couponDiscount: 0,
            couponCode: '',

            // Payment method
            paymentMethod: 'cod',

            // Active offers (fetched from API, not persisted)
            activeOffers: [],

            // COD advance fee — default ₹59, overridden by HQ cod_advance offer
            codFee: 59,

            // Prepaid discount — controlled from HQ prepaid_discount offer
            prepaidDiscount: 0,
            prepaidDiscountType: 'percent', // 'percent' | 'fixed'
            prepaidLabel: '',

            setActiveOffers: (offers) => {
                const codOffer = offers.find(o => o.type === 'cod_advance' && o.isActive)
                const prepaidOffer = offers.find(o => o.type === 'prepaid_discount' && o.isActive)
                set({
                    activeOffers: offers,
                    codFee: codOffer ? (codOffer.advanceAmount || 59) : 59,
                    prepaidDiscount: prepaidOffer ? (prepaidOffer.discountValue || 0) : 0,
                    prepaidDiscountType: prepaidOffer ? (prepaidOffer.discountType || 'percent') : 'percent',
                    prepaidLabel: prepaidOffer ? (prepaidOffer.label || '') : '',
                })
            },

            addToCart: (product) => {
                const { items } = get()
                const existing = items.find(
                    i => i.id === product.id && i.selectedSize === product.selectedSize && i.variantId === product.variantId
                )
                if (existing) {
                    set(s => ({ items: s.items.map(i => i.id === product.id && i.selectedSize === product.selectedSize && i.variantId === product.variantId ? { ...i, quantity: i.quantity + (product.quantity || 1) } : i) }))
                } else {
                    set(s => ({ items: [...s.items, { ...product, quantity: product.quantity || 1 }] }))
                }
                get().calculateTotals()
            },

            buyNow: (product) => {
                set({ items: [{ ...product, quantity: product.quantity || 1 }], isCartOpen: true })
                get().calculateTotals()
            },

            setCartOpen: (isOpen) => set({ isCartOpen: isOpen }),

            removeFromCart: (productId, selectedSize, variantId) => {
                set(s => ({ items: s.items.filter(i => !(i.id === productId && i.selectedSize === selectedSize && i.variantId === variantId)) }))
                get().calculateTotals()
            },

            updateQuantity: (productId, selectedSize, variantId, quantity) => {
                if (quantity <= 0) { get().removeFromCart(productId, selectedSize, variantId); return }
                set(s => ({ items: s.items.map(i => i.id === productId && i.selectedSize === selectedSize && i.variantId === variantId ? { ...i, quantity } : i) }))
                get().calculateTotals()
            },

            clearCart: () => set({
                items: [], totalItems: 0, totalPrice: 0,
                appliedCoupon: null, couponDiscount: 0, couponCode: '',
                paymentMethod: 'razorpay'
            }),

            setPaymentMethod: (method) => set({ paymentMethod: method }),

            applyCoupon: (couponData, displayDiscount) => {
                set({
                    appliedCoupon: { ...couponData.coupon, ...(displayDiscount && { displayDiscount }) },
                    couponDiscount: couponData.discountAmount || couponData.savings || 0,
                    couponCode: couponData.coupon.code,
                })
            },

            removeCoupon: () => set({ appliedCoupon: null, couponDiscount: 0, couponCode: '' }),

            calculateTotals: () => {
                const { items } = get()
                set({
                    totalItems: items.reduce((s, i) => s + i.quantity, 0),
                    totalPrice: items.reduce((s, i) => s + i.price * i.quantity, 0),
                })
            },

            // Returns full price breakdown
            getFinalTotal: () => {
                const { totalPrice, couponDiscount, paymentMethod, prepaidDiscount, prepaidDiscountType, codFee } = get()
                const afterCoupon = Math.max(0, totalPrice - couponDiscount)
                const shipping = afterCoupon >= 499 ? 0 : 50

                // Prepaid discount
                let prepaidSaving = 0
                if (paymentMethod === 'razorpay' && prepaidDiscount > 0) {
                    prepaidSaving = prepaidDiscountType === 'percent'
                        ? Math.round(afterCoupon * prepaidDiscount / 100)
                        : prepaidDiscount
                }

                const subtotal = afterCoupon - prepaidSaving
                const cod = paymentMethod === 'cod' ? codFee : 0
                const finalTotal = subtotal + shipping + cod

                return {
                    originalTotal: totalPrice,
                    couponDiscount,
                    afterCoupon,
                    prepaidSaving,
                    subtotal,
                    shipping,
                    codFee: cod,
                    finalTotal,
                    payNowAmount: paymentMethod === 'cod' ? cod : finalTotal,
                    payOnDelivery: paymentMethod === 'cod' ? (finalTotal - cod) : 0,
                }
            },
        }),
        {
            name: 'cart-storage',
            partialize: s => ({
                items: s.items,
                totalItems: s.totalItems,
                totalPrice: s.totalPrice,
                appliedCoupon: s.appliedCoupon,
                couponDiscount: s.couponDiscount,
                couponCode: s.couponCode,
                paymentMethod: s.paymentMethod,
            })
        }
    )
)

export default useCartStore
