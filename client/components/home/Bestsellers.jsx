'use client';

import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import { ProductCard } from '../common/ProductCard';

const Bestsellers = () => {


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
        image: '/images/product1.png',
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
        image: '/images/product1.png',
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

 

  return (
    <section className="py-16 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center mb-12">
          <h2 className="text-4xl font-semibold text-gray-900 mb-4">Bestsellers</h2>
        </div>

        {/* Tabs */}
        <Tabs defaultValue="sunscreen" className="w-full">
          <TabsList className="flex justify-center gap-4 mb-12 bg-transparent border-0 p-0 mx-auto">
            {categories.map((category) => (
              <TabsTrigger
                key={category.id}
                value={category.id}
                className={cn(
                  "rounded-md px-6 py-2.5 text-base font-medium min-w-[140px] ",
                  "transition-all duration-200",
                  "data-[state=active]:bg-primary data-[state=active]:text-white data-[state=active]:shadow-md",
                  "data-[state=inactive]:bg-white data-[state=inactive]:border data-[state=inactive]:border-gray-200 data-[state=inactive]:shadow-sm "
                )}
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