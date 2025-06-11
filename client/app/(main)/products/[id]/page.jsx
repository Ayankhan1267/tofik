'use client';

import { useState } from 'react';
import { useParams } from 'next/navigation';
import { Star, Heart, ShoppingCart, Crown, Check } from 'lucide-react';
import { Breadcrumb, BreadcrumbList, BreadcrumbItem, BreadcrumbLink, BreadcrumbSeparator, BreadcrumbPage } from '@/components/ui/breadcrumb';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ProductImageCarousel } from '@/components/product/ProductImageCarousel';
import { cn } from '@/lib/utils';
import useCartStore from '@/store/cartStore';
import { toast } from 'sonner';
import FAQs from '@/components/product/FAQs';
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from '@/components/ui/accordion';
import HowToUse from '@/components/product/HowToUse';
import FrequentlyBoughtTogether from '@/components/product/FrequentlyBoughtTogether';
import { Separator } from '@/components/ui/separator';

function ProductDetails() {
  const { id } = useParams();
  const addToCart = useCartStore((state) => state.addToCart);
  
  const [selectedSize, setSelectedSize] = useState('100g');
  const [purchaseOption, setPurchaseOption] = useState('subscribe');
  const [isFavorite, setIsFavorite] = useState(false);
  const [quantity, setQuantity] = useState(1);

  // Sample product data - in real app, fetch based on id
  const product = {
    id: parseInt(id),
    name: 'Pure Radiance Oil',
    skinType: 'Oily',
    rating: 4.8,
    reviewCount: 179,
    price: 499,
    originalPrice: 624,
    discount: '20% OFF',
    description: 'Our best-selling face oil that targets signs of aging and outperforms a leading anti-aging moisturizer.',
    promise: 'Visible glow in 10 days',
    sizes: ['100g', '80g', '50g'],
    images: [
      '/images/product-img.png',
      '/images/product-img.png',
    ],
    bestseller: true,
    features: [
      { icon: '🚫', name: 'Paraben', description: 'Free' },
      { icon: '🧪', name: 'Sulfate', description: 'Free' },
      { icon: '🔬', name: 'Clinically', description: 'Tested' },
      { icon: '🐰', name: 'Cruelty', description: 'Free' },
      { icon: '🌱', name: '100%', description: 'Vegan' }
    ],
    ingredients: ['Hyaluronic Acid', 'Fakseed Oil', 'Watermelon Extract'],
    socialProof: {
      soldRecently: '19.2k',
      viewsThisWeek: '5k+'
    }
  };

  const handleAddToCart = () => {
    addToCart({
      id: product.id,
      name: product.name,
      price: purchaseOption === 'subscribe' ? 449 : 499,
      image: product.images[0],
      selectedSize,
      quantity
    });

    toast.success(`Added ${product.name} to cart!`, {
      description: `₹${purchaseOption === 'subscribe' ? 449 : 499} • Size: ${selectedSize} • Qty: ${quantity}`,
    });
  };

  const toggleFavorite = () => {
    setIsFavorite(!isFavorite);
    toast.success(isFavorite ? 'Removed from favorites' : 'Added to favorites');
  };

  return (
      <div className="min-h-screen bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
              {/* Breadcrumb */}
              <Breadcrumb className="mb-8">
                  <BreadcrumbList>
                      <BreadcrumbItem>
                          <BreadcrumbLink
                              href="/"
                              className="text-gray-600 hover:text-gray-900">
                              HOME
                          </BreadcrumbLink>
                      </BreadcrumbItem>
                      <BreadcrumbSeparator />
                      <BreadcrumbItem>
                          <BreadcrumbPage className="text-gray-900 font-medium">SHOP</BreadcrumbPage>
                      </BreadcrumbItem>
                  </BreadcrumbList>
              </Breadcrumb>

              {/* Main Product Section */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 mb-16">
                  {/* Product Images */}
                  <div className="relative">
                      <ProductImageCarousel images={product.images} />
                      {product.bestseller && (
                          <Badge className="absolute top-4 right-6 bg-red-500 text-white px-3 py-1 text-xs font-semibold">BESTSELLER</Badge>
                      )}
                  </div>

                  {/* Product Info */}
                  <div className="space-y-6">
                      {/* Title and Basic Info */}
                      <div>
                          <h1 className="text-3xl font-bold text-gray-900 mb-2">{product.name}</h1>
                          <p className="text-gray-600">
                              <span className="text-red-500">Skin Type :</span> {product.skinType}
                          </p>
                      </div>

                      {/* Rating */}
                      <div className="flex items-center gap-2">
                          <div className="flex">
                              {[...Array(5)].map((_, i) => (
                                  <Star
                                      key={i}
                                      className={cn('w-5 h-5', i < Math.floor(product.rating) ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300')}
                                  />
                              ))}
                          </div>
                          <span className="font-medium text-gray-900">{product.rating}</span>
                          <span className="text-blue-600 underline cursor-pointer">{product.reviewCount} reviews</span>
                      </div>

                      {/* Promise */}
                      <p className="text-gray-900 font-medium">{product.promise}</p>

                      {/* Price */}
                      <div className="flex items-center gap-3">
                          <span className="text-4xl font-bold text-gray-900">₹ {product.price}</span>
                          <Badge className="bg-cyan-100 text-cyan-700 px-2 py-1">{product.discount}</Badge>
                      </div>

                      {/* Description */}
                      <p className="text-gray-700 leading-relaxed">{product.description}</p>

                      {/* Size Selection */}
                      <div className="space-y-3">
                          <div className="flex gap-3">
                              {product.sizes.map((size) => (
                                  <Button
                                      key={size}
                                      variant={selectedSize === size ? 'default' : 'outline'}
                                      onClick={() => setSelectedSize(size)}
                                      className={cn(
                                          'px-6 py-2 rounded-full',
                                          selectedSize === size ? 'bg-primary text-white' : 'bg-white text-gray-700 border-gray-300'
                                      )}>
                                      {size}
                                  </Button>
                              ))}
                          </div>
                      </div>

                      {/* Purchase Options */}
                      <div className="space-y-4 bg-gray-50 p-4 rounded-lg">
                          {/* Subscribe & Save */}
                          <label className="flex items-center justify-between cursor-pointer">
                              <div className="flex items-center gap-3">
                                  <input
                                      type="radio"
                                      name="purchase-option"
                                      value="subscribe"
                                      checked={purchaseOption === 'subscribe'}
                                      onChange={(e) => setPurchaseOption(e.target.value)}
                                      className="w-4 h-4 text-primary"
                                  />
                                  <div>
                                      <div className="flex items-center gap-2">
                                          <span className="font-medium text-gray-900">Subscribe & save 10%</span>
                                          <Crown className="w-4 h-4 text-yellow-500" />
                                      </div>
                                      <p className="text-sm text-gray-600">Exclusive saving | Cancel anytime</p>
                                  </div>
                              </div>
                              <div className="text-right">
                                  <span className="line-through text-gray-500">₹499</span>
                                  <span className="font-bold text-gray-900">₹449</span>
                              </div>
                          </label>

                          {/* One Time Purchase */}
                          <label className="flex items-center justify-between cursor-pointer">
                              <div className="flex items-center gap-3">
                                  <input
                                      type="radio"
                                      name="purchase-option"
                                      value="onetime"
                                      checked={purchaseOption === 'onetime'}
                                      onChange={(e) => setPurchaseOption(e.target.value)}
                                      className="w-4 h-4 text-primary"
                                  />
                                  <span className="font-medium text-gray-900">One Time Purchase</span>
                              </div>
                              <span className="font-bold text-gray-900">₹449</span>
                          </label>
                      </div>

                      {/* Action Buttons */}
                      <div className="flex gap-4">
                          <Button
                              variant="outline"
                              onClick={handleAddToCart}
                              className="flex-1 h-12 border-2 border-gray-300 text-gray-900 font-semibold hover:border-gray-400">
                              ADD TO CART
                          </Button>
                          <Button className="flex-1 h-12 bg-primary hover:bg-primary/90 text-white font-semibold">BUY NOW</Button>
                      </div>

                      {/* Social Proof */}
                      <div className="flex items-center gap-4 text-sm text-gray-600">
                          <span className="flex items-center gap-1">
                              <span className="font-semibold text-gray-900">{product.socialProof.soldRecently} Sold</span>
                              recently
                          </span>
                          <span>|</span>
                          <span className="flex items-center gap-1">
                              <span className="font-semibold text-gray-900">{product.socialProof.viewsThisWeek} views</span>
                              this week
                          </span>
                      </div>

                      {/* Features */}
                      <div className="flex items-center gap-1 text-sm text-gray-600">
                          <Check className="w-4 h-4 text-green-500" />
                          <span>Free Shipping over ₹400</span>
                          <Check className="w-4 h-4 text-green-500 ml-4" />
                          <span>Try risk-free for 30 days or your money back</span>
                      </div>

                      {/* Product Features */}
                      <div className="grid grid-cols-5 gap-4 pt-6 border-t">
                          {product.features.map((feature, index) => (
                              <div
                                  key={index}
                                  className="text-center">
                                  <div className="text-2xl mb-2">{feature.icon}</div>
                                  <div className="text-xs">
                                      <div className="font-medium text-gray-900">{feature.name}</div>
                                      <div className="text-gray-600">{feature.description}</div>
                                  </div>
                              </div>
                          ))}
                      </div>
                  </div>
              </div>

            {/* FAQs */}
            <FAQs product={product}/>
             
       
          </div>

<Separator className='my-8' />
          {/* How to Use Section */}
          <HowToUse />



          {/* Frequently Bought Together */}
          <FrequentlyBoughtTogether  />
      </div>
  )
}

export default ProductDetails; 