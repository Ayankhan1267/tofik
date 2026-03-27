import { create } from 'zustand'
import { persist } from 'zustand/middleware'

const useWishlistStore = create(
    persist(
        (set, get) => ({
            items: [],

            addToWishlist: (product) => {
                const { items } = get()
                const id = product.id || product._id
                if (items.find((i) => (i.id || i._id) === id)) return
                set({ items: [...items, product] })
            },

            removeFromWishlist: (productId) => {
                set((state) => ({
                    items: state.items.filter((i) => (i.id || i._id) !== productId)
                }))
            },

            isInWishlist: (productId) => {
                return get().items.some((i) => (i.id || i._id) === productId)
            },

            toggleWishlist: (product) => {
                const id = product.id || product._id
                if (get().isInWishlist(id)) {
                    get().removeFromWishlist(id)
                    return false
                } else {
                    get().addToWishlist(product)
                    return true
                }
            },

            clearWishlist: () => set({ items: [] }),
        }),
        { name: 'rabt-wishlist' }
    )
)

export default useWishlistStore
