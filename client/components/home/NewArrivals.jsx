'use client';

import { useState } from 'react';
import { Heart, Star, ShoppingCart, Sparkles } from 'lucide-react';
import useCartStore from '@/store/cartStore';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

const NewArrivals = () => {
  const addToCart = useCartStore((state) => state.addToCart);
  const [favorites, setFavorites] = useState(new Set());

  const newProducts = [
    {
      id: 9,
      name: 'Vitamin E Nourishing Night Cream',
      category: 'All Skins Type',
      image: '/images/new1.jpg',
      rating: 4.8,
      reviewCount: 89,
      price: 699,
      originalPrice: 899,
      discount: '22% OFF',
      sizes: ['100g', '80g', '50g'],
      defaultSize: '100g',
      isNew: true,
    },
    {
      id: 10,
      name: 'Hyaluronic Acid Hydrating Serum',
      category: 'Dry & Sensitive Skin',
      image: '/images/new2.jpg',
      rating: 4.9,
      reviewCount: 124,
      price: 799,
      originalPrice: 999,
      discount: '20% OFF',
      sizes: ['100g', '80g', '50g'],
      defaultSize: '100g',
      isNew: true,
    },
    {
      id: 11,
      name: 'Green Tea Antioxidant Face Mask',
      category: 'All Skins Type',
      image: '/images/new3.jpg',
      rating: 4.7,
      reviewCount: 67,
      price: 549,
      originalPrice: 699,
      discount: '21% OFF',
      sizes: ['100g', '80g', '50g'],
      defaultSize: '100g',
      isNew: true,
    },
    {
      id: 12,
      name: 'Rosehip Oil Repair Serum',
      category: 'Mature Skin',
      image: '/images/new4.jpg',
      rating: 4.6,
      reviewCount: 156,
      price: 899,
      originalPrice: 1199,
      discount: '25% OFF',
      sizes: ['100g', '80g', '50g'],
      defaultSize: '100g',
      isNew: true,
    },
  ];

  const toggleFavorite = (productId) => {
    setFavorites(prev => {
      const newFavorites = new Set(prev);
      if (newFavorites.has(productId)) {
        newFavorites.delete(productId);
        toast.success('Removed from favorites');
      } else {
        newFavorites.add(productId);
        toast.success('Added to favorites');
      }
      return newFavorites;
    });
  };

  const ProductCard = ({ product }) => {
    const [selectedSize, setSelectedSize] = useState(product.defaultSize);

    const handleAddToCart = () => {
      addToCart({
        id: product.id,
        name: product.name,
        price: product.price,
        image: product.image,
        selectedSize,
      });
      
      toast.success(`Added ${product.name} (${selectedSize}) to cart!`, {
        description: `₹${product.price} • Size: ${selectedSize}`,
        action: {
          label: "View Cart",
          onClick: () => console.log("View cart clicked"),
        },
      });
    };

    return (
      <div className="group bg-white rounded-2xl shadow-sm hover:shadow-2xl transition-all duration-300 overflow-hidden border border-gray-100 hover:border-teal-200 hover:-translate-y-1">
        <div className="relative">
          {/* Product Image */}
          <div className="aspect-square bg-gradient-to-br from-teal-50 to-cyan-50 p-6">
            <div className="w-full h-full bg-gradient-to-br from-gray-100 to-gray-200 rounded-xl flex items-center justify-center relative overflow-hidden">
              <span className="text-gray-400 text-sm">Product Image</span>
              
              {/* Sparkle Animation */}
              <div className="absolute inset-0 opacity-20">
                <div className="absolute top-4 right-4 text-teal-300 animate-pulse">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div className="absolute bottom-6 left-6 text-cyan-300 animate-pulse delay-700">
                  <Sparkles className="w-3 h-3" />
                </div>
              </div>
            </div>
          </div>

          {/* New Badge */}
          {product.isNew && (
            <div className="absolute top-3 left-3 bg-gradient-to-r from-teal-500 to-cyan-500 text-white text-xs font-semibold px-3 py-1 rounded-full flex items-center gap-1">
              <Sparkles className="w-3 h-3" />
              NEW
            </div>
          )}

          {/* Favorite Button */}
          <button
            onClick={() => toggleFavorite(product.id)}
            className="absolute top-3 right-3 w-9 h-9 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center shadow-md hover:shadow-lg transition-all duration-200 hover:scale-110"
          >
            <Heart
              className={cn(
                "w-4 h-4 transition-colors duration-200",
                favorites.has(product.id)
                  ? "fill-red-500 text-red-500"
                  : "text-gray-400 hover:text-red-500"
              )}
            />
          </button>

          {/* Quick View Button */}
          <button className="absolute inset-0 bg-black/0 hover:bg-black/5 transition-all duration-300 opacity-0 group-hover:opacity-100 flex items-center justify-center">
            <div className="bg-white/90 backdrop-blur-sm rounded-full p-3 shadow-lg transform translate-y-4 group-hover:translate-y-0 transition-transform duration-300">
              <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
          </button>
        </div>

        {/* Product Info */}
        <div className="p-6">
          <div className="space-y-4">
            {/* Product Name */}
            <h3 className="font-semibold text-gray-900 text-lg leading-tight group-hover:text-teal-600 transition-colors duration-200 line-clamp-2">
              {product.name}
            </h3>

            {/* Category */}
            <p className="text-teal-600 text-sm font-medium">{product.category}</p>

            {/* Rating */}
            <div className="flex items-center gap-2">
              <div className="flex items-center">
                <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                <span className="text-sm font-medium text-gray-700 ml-1">
                  {product.rating}
                </span>
              </div>
              <span className="text-sm text-gray-500">({product.reviewCount})</span>
              <span className="ml-auto text-xs bg-gradient-to-r from-teal-100 to-cyan-100 text-teal-700 px-2 py-1 rounded-full font-medium">
                ⭐ Trending
              </span>
            </div>

            {/* Size Options */}
            <div className="space-y-2">
              <div className="flex gap-2">
                {product.sizes.map((size) => (
                  <button
                    key={size}
                    onClick={() => setSelectedSize(size)}
                    className={cn(
                      "px-3 py-1.5 rounded-lg text-sm font-medium transition-all duration-200",
                      selectedSize === size
                        ? "bg-teal-500 text-white shadow-md"
                        : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                    )}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>

            {/* Price */}
            <div className="flex items-center gap-2">
              <span className="text-xl font-bold text-gray-900">₹ {product.price}</span>
              {product.originalPrice && (
                <>
                  <span className="text-sm text-gray-500 line-through">₹ {product.originalPrice}</span>
                  <span className="text-xs bg-gradient-to-r from-orange-100 to-red-100 text-orange-700 px-2 py-1 rounded-full font-medium">
                    {product.discount}
                  </span>
                </>
              )}
            </div>

            {/* Add to Cart Button */}
            <button
              onClick={handleAddToCart}
              className="w-full bg-teal-500 hover:bg-teal-600 text-white font-semibold py-3 rounded-xl transition-all duration-200 flex items-center justify-center gap-2 hover:scale-[1.02] hover:shadow-lg transform"
            >
              <ShoppingCart className="w-5 h-5" />
              ADD TO CART
            </button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <section className="py-16 bg-gradient-to-br from-gray-50 to-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center mb-12">
          <div className="flex items-center justify-center gap-2 mb-4">
            <Sparkles className="w-6 h-6 text-teal-500" />
            <h2 className="text-4xl font-bold text-gray-900">New Arrivals</h2>
            <Sparkles className="w-6 h-6 text-teal-500" />
          </div>
          <p className="text-gray-600 max-w-2xl mx-auto text-lg">
            Discover our latest skincare innovations, crafted with cutting-edge ingredients for exceptional results.
          </p>
        </div>

        {/* Products Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {newProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>

        {/* View All Button */}
        <div className="text-center mt-12">
          <button className="bg-white border-2 border-teal-500 text-teal-600 hover:bg-teal-500 hover:text-white px-8 py-3 rounded-full font-semibold transition-all duration-300 hover:scale-105 shadow-md hover:shadow-lg">
            View All New Arrivals
          </button>
        </div>
      </div>
    </section>
  );
};

export default NewArrivals; 