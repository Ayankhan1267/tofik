'use client';

import { useState } from 'react';
import { Heart, Star, ShoppingCart } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import useCartStore from '@/store/cartStore';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

const Bestsellers = () => {
  const addToCart = useCartStore((state) => state.addToCart);
  const [favorites, setFavorites] = useState(new Set());

  const categories = [
    { id: 'sunscreen', label: 'Sunscreen' },
    { id: 'moisturizer', label: 'Moisturizer' },
    { id: 'serum', label: 'Serum' },
    { id: 'face-wash', label: 'Face wash' },
  ];

  const products = {
    sunscreen: [
      {
        id: 1,
        name: 'Bello Sunscreen Lotion SPF 50+',
        category: 'All Skins Type',
        image: '/images/sunscreen1.jpg',
        rating: 4.5,
        reviewCount: 179,
        price: 499,
        originalPrice: 624,
        discount: '20% OFF',
        sizes: ['100g', '80g', '50g'],
        defaultSize: '100g',
        bestseller: true,
      },
      {
        id: 2,
        name: 'Japanese Sunscreen Gel SPF 70 PA+',
        category: 'All Skins Type',
        image: '/images/sunscreen2.jpg',
        rating: 4.6,
        reviewCount: 179,
        price: 499,
        originalPrice: 624,
        discount: '20% OFF',
        sizes: ['100g', '80g', '50g'],
        defaultSize: '100g',
        bestseller: true,
      },
    ],
    moisturizer: [
      {
        id: 3,
        name: 'Hydrating Day Moisturizer',
        category: 'All Skins Type',
        image: '/images/moisturizer1.jpg',
        rating: 4.4,
        reviewCount: 165,
        price: 399,
        originalPrice: 499,
        discount: '20% OFF',
        sizes: ['100g', '80g', '50g'],
        defaultSize: '100g',
        bestseller: true,
      },
      {
        id: 4,
        name: 'Night Repair Moisturizer',
        category: 'All Skins Type',
        image: '/images/moisturizer2.jpg',
        rating: 4.7,
        reviewCount: 203,
        price: 549,
        originalPrice: 686,
        discount: '20% OFF',
        sizes: ['100g', '80g', '50g'],
        defaultSize: '100g',
        bestseller: true,
      },
    ],
    serum: [
      {
        id: 5,
        name: '10% Niacinamide Serum with vitamin c',
        category: 'All Skins Type',
        image: '/images/serum1.jpg',
        rating: 4.3,
        reviewCount: 179,
        price: 499,
        originalPrice: 624,
        discount: '20% OFF',
        sizes: ['100g', '80g', '50g'],
        defaultSize: '100g',
        bestseller: true,
      },
      {
        id: 6,
        name: 'Vitamin C Brightening Serum',
        category: 'All Skins Type',
        image: '/images/serum2.jpg',
        rating: 4.8,
        reviewCount: 234,
        price: 599,
        originalPrice: 749,
        discount: '20% OFF',
        sizes: ['100g', '80g', '50g'],
        defaultSize: '100g',
        bestseller: true,
      },
    ],
    'face-wash': [
      {
        id: 7,
        name: 'Phyto-Retinol Advanced Clinical Cream',
        category: 'All Skins Type',
        image: '/images/facewash1.jpg',
        rating: 4.1,
        reviewCount: 179,
        price: 499,
        originalPrice: 624,
        discount: '20% OFF',
        sizes: ['100g', '80g', '50g'],
        defaultSize: '100g',
        bestseller: true,
      },
      {
        id: 8,
        name: 'Gentle Foam Cleanser',
        category: 'All Skins Type',
        image: '/images/facewash2.jpg',
        rating: 4.5,
        reviewCount: 156,
        price: 349,
        originalPrice: 436,
        discount: '20% OFF',
        sizes: ['100g', '80g', '50g'],
        defaultSize: '100g',
        bestseller: true,
      },
    ],
  };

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
          <div className="aspect-square bg-gradient-to-br from-gray-50 to-gray-100 p-6">
            <div className="w-full h-full bg-gray-200 rounded-xl flex items-center justify-center">
              <span className="text-gray-400 text-sm">Product Image</span>
            </div>
          </div>

          {/* Badges */}
          {product.bestseller && (
            <div className="absolute top-3 left-3 bg-red-500 text-white text-xs font-semibold px-3 py-1 rounded-full">
              BESTSELLER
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
            <p className="text-gray-600 text-sm font-medium">{product.category}</p>

            {/* Rating */}
            <div className="flex items-center gap-2">
              <div className="flex items-center">
                <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                <span className="text-sm font-medium text-gray-700 ml-1">
                  {product.rating}
                </span>
              </div>
              <span className="text-sm text-gray-500">({product.reviewCount})</span>
              <span className="ml-auto text-xs bg-red-100 text-red-700 px-2 py-1 rounded-full font-medium">
                🔥 Bestseller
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
                  <span className="text-xs bg-teal-100 text-teal-700 px-2 py-1 rounded-full font-medium">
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
    <section className="py-16 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold text-gray-900 mb-4">Bestsellers</h2>
        </div>

        {/* Tabs */}
        <Tabs defaultValue="sunscreen" className="w-full">
          <TabsList className="grid w-full max-w-md mx-auto grid-cols-4 mb-12 bg-gray-100 p-1 rounded-xl">
            {categories.map((category) => (
              <TabsTrigger
                key={category.id}
                value={category.id}
                className="rounded-lg data-[state=active]:bg-teal-500 data-[state=active]:text-white font-medium transition-all duration-200"
              >
                {category.label}
              </TabsTrigger>
            ))}
          </TabsList>

          {/* Tab Content */}
          {categories.map((category) => (
            <TabsContent key={category.id} value={category.id} className="mt-0">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                {products[category.id]?.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            </TabsContent>
          ))}
        </Tabs>
      </div>
    </section>
  );
};

export default Bestsellers; 