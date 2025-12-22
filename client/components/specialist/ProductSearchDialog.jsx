'use client'

import { useState, useMemo } from 'react'
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useProducts } from '@/hooks/useProducts'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'

export default function ProductSearchDialog({ open, onOpenChange, onProductSelect }) {
    const [searchQuery, setSearchQuery] = useState('')
    
    // Fetch all products. We can add more specific params if needed.
    const { data: productsData, isLoading } = useProducts({ limit: 100 }); // Fetch a large number to get all products
    const allProducts = productsData?.data?.products || [];

    const filteredProducts = useMemo(() => {
        if (!searchQuery) {
            return allProducts;
        }
        return allProducts.filter(product =>
            product.name.toLowerCase().includes(searchQuery.toLowerCase())
        );
    }, [searchQuery, allProducts]);

    const handleSelect = (product) => {
        onProductSelect(product)
        onOpenChange(false)
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-lg">
                <DialogHeader>
                    <DialogTitle>Search & Select a Product</DialogTitle>
                </DialogHeader>
                <div className="p-1">
                    <Input
                        placeholder="Type to search for a product..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                </div>
                <ScrollArea className="h-72">
                    <div className="p-2 space-y-2">
                        {isLoading && <p className="text-center text-sm text-gray-500">Loading products...</p>}
                        
                        {!isLoading && filteredProducts.length === 0 && (
                             <p className="text-center text-sm text-gray-500">No products found.</p>
                        )}

                        {filteredProducts.map(product => (
                            <div
                                key={product._id}
                                className="flex items-center gap-3 p-2 rounded-md hover:bg-gray-100 cursor-pointer"
                                onClick={() => handleSelect(product)}
                            >
                                <Avatar className="h-10 w-10 rounded-md">
                                    <AvatarImage src={product.images?.find(img => img.isPrimary)?.url} />
                                    <AvatarFallback>{product.name.charAt(0)}</AvatarFallback>
                                </Avatar>
                                <div className="flex-1">
                                    <p className="text-sm font-medium">{product.name}</p>
                                    <p className="text-xs text-gray-500">
                                        {product.category}
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>
                </ScrollArea>
            </DialogContent>
        </Dialog>
    )
}
