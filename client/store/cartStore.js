import { create } from 'zustand'
import { persist } from 'zustand/middleware'

const useCartStore = create(
    persist(
        (set, get) => ({
            items: [],
            totalItems: 0,
            totalPrice: 0,
            isCartOpen: false,

            addToCart: (product) => {
                const { items } = get()
                const existingItem = items.find(
                    (item) => item.id === product.id && item.selectedSize === product.selectedSize && item.variantId === product.variantId
                )

                if (existingItem) {
                    set((state) => ({
                        items: state.items.map((item) =>
                            item.id === product.id && item.selectedSize === product.selectedSize && item.variantId === product.variantId
                                ? { ...item, quantity: item.quantity + 1 }
                                : item
                        )
                    }))
                } else {
                    set((state) => ({
                        items: [...state.items, { ...product, quantity: 1 }]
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
                        item.id === productId && item.selectedSize === selectedSize && item.variantId === variantId ? { ...item, quantity } : item
                    )
                }))
                get().calculateTotals()
            },

            clearCart: () => {
                set({ items: [], totalItems: 0, totalPrice: 0 })
            },

            calculateTotals: () => {
                const { items } = get()
                const totalItems = items.reduce((sum, item) => sum + item.quantity, 0)
                const totalPrice = items.reduce((sum, item) => sum + item.price * item.quantity, 0)
                set({ totalItems, totalPrice })
            }
        }),
        {
            name: 'cart-storage'
        }
    )
)

export default useCartStore

