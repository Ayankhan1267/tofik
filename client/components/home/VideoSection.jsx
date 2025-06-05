'use client';

import { useState, useRef } from 'react';
import { Play, ChevronLeft, ChevronRight, X, ShoppingCart } from 'lucide-react';
import { cn } from '@/lib/utils';
import Image from 'next/image';

const VideoSection = () => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isVideoModalOpen, setIsVideoModalOpen] = useState(false);
  const [currentVideo, setCurrentVideo] = useState(null);
  const sliderRef = useRef(null);

  // Using a sample video URL for demo purposes
  const sampleVideoUrl = "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4";

  const videoData = [
    {
      id: 1,
      title: 'Hydrating Face Serum',
      description: 'Deep hydration for glowing skin',
      thumbnail: '/images/video-placeholder.png',
      videoUrl: sampleVideoUrl,
      productId: 'hydrating-serum',
      person: {
        name: 'Sarah',
        image: '/images/person-1.jpg'
      }
    },
    {
      id: 2,
      title: 'Vitamin C Brightening Cream',
      description: 'Brighten and even skin tone',
      thumbnail: '/images/video-placeholder.png',
      videoUrl: sampleVideoUrl,
      productId: 'vitamin-c-cream',
      person: {
        name: 'Maya',
        image: '/images/person-2.jpg'
      }
    },
    {
      id: 3,
      title: 'Niacinamide Pore Refiner',
      description: 'Minimize pores and control oil',
      thumbnail: '/images/video-placeholder.png',
      videoUrl: sampleVideoUrl,
      productId: 'niacinamide-serum',
      person: {
        name: 'Lisa',
        image: '/images/person-3.jpg'
      }
    },
    {
      id: 4,
      title: 'Sunscreen SPF 50+',
      description: 'Ultimate UV protection',
      thumbnail: '/images/video-placeholder.png',
      videoUrl: sampleVideoUrl,
      productId: 'sunscreen-spf50',
      person: {
        name: 'Emma',
        image: '/images/person-4.jpg'
      }
    },
    {
      id: 5,
      title: 'Anti-Aging Night Cream',
      description: 'Rejuvenate while you sleep',
      thumbnail: '/images/video-placeholder.png',
      videoUrl: sampleVideoUrl,
      productId: 'night-cream',
      person: {
        name: 'Sophie',
        image: '/images/person-5.jpg'
      }
    }
  ];

  const nextSlide = () => {
    const maxSlides = Math.max(1, videoData.length - 2); // Show 3 cards at a time on desktop
    setCurrentSlide((prev) => (prev + 1) % maxSlides);
  };

  const prevSlide = () => {
    const maxSlides = Math.max(1, videoData.length - 2);
    setCurrentSlide((prev) => (prev - 1 + maxSlides) % maxSlides);
  };

  const openVideoModal = (video) => {
    setCurrentVideo(video);
    setIsVideoModalOpen(true);
  };

  const closeVideoModal = () => {
    setIsVideoModalOpen(false);
    setCurrentVideo(null);
  };

  const handleBuyItem = (productId) => {
    // Navigate to product page (for demo, just log)
    console.log(`Navigating to product: ${productId}`);
    // In real app: router.push(`/products/${productId}`);
  };

  const VideoCard = ({ video, index }) => (
    <div className="flex-shrink-0 w-72 h-96 mx-3">
      <div className={cn(
        "relative w-full h-full rounded-3xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300 hover:scale-105 cursor-pointer",
        video.bgColor
      )}>
       <Image
            src={video.thumbnail}
            alt={video.title}
            fill
            className="object-cover"
            quality={100}
        />

     

      

        {/* Play Button */}
        <button
          onClick={() => openVideoModal(video)}
          className="absolute inset-0 flex items-center justify-center group z-10"
        >
          <div className="w-20 h-20 bg-black/70 backdrop-blur-sm rounded-full flex items-center justify-center group-hover:bg-black/80 transition-all duration-300 group-hover:scale-110 shadow-2xl">
            <Play className="w-10 h-10 text-white ml-1" fill="white" />
          </div>
        </button>

        {/* Product Info */}
       

        {/* Buy Button */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            handleBuyItem(video.productId);
          }}
          className="absolute bottom-6 left-6 right-6 bg-teal-500 hover:bg-teal-600 text-white font-semibold py-3 px-6 rounded-xl transition-all duration-200 hover:scale-105 flex items-center justify-center gap-2 shadow-lg z-5"
        >
          <ShoppingCart className="w-4 h-4" />
          Buy This Item
        </button>
      </div>
    </div>
  );

  return (
    <>
      <section className="py-20 ">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Section Header */}
          <div className="text-center mb-16">
            <h2 className="text-5xl md:text-6xl font-bold text-gray-900 mb-6">
              Watch It. Love It
            </h2>
            <p className="text-gray-600 max-w-2xl mx-auto text-lg">
              See our products in action and discover the perfect skincare routine for your needs.
            </p>
          </div>

          {/* Video Slider */}
          <div className="relative">
            {/* Navigation Buttons */}
            <button
              onClick={prevSlide}
              className="absolute left-0 top-1/2 -translate-y-1/2 z-20 w-14 h-14 bg-white/95 backdrop-blur-sm rounded-full shadow-xl hover:shadow-2xl transition-all duration-300 hover:scale-110 flex items-center justify-center group border border-gray-200"
            >
              <ChevronLeft className="w-7 h-7 text-gray-600 group-hover:text-teal-600 transition-colors" />
            </button>

            <button
              onClick={nextSlide}
              className="absolute right-0 top-1/2 -translate-y-1/2 z-20 w-14 h-14 bg-white/95 backdrop-blur-sm rounded-full shadow-xl hover:shadow-2xl transition-all duration-300 hover:scale-110 flex items-center justify-center group border border-gray-200"
            >
              <ChevronRight className="w-7 h-7 text-gray-600 group-hover:text-teal-600 transition-colors" />
            </button>

            {/* Slider Container */}
            <div className="overflow-hidden py-12 mx-16">
              <div
                ref={sliderRef}
                className="flex transition-transform duration-500 ease-out"
                style={{
                  transform: `translateX(-${currentSlide * 312}px)` // 288px width + 24px margin
                }}
              >
                {videoData.map((video, index) => (
                  <VideoCard key={video.id} video={video} index={index} />
                ))}
              </div>
            </div>

            {/* Slide Indicators */}
            <div className="flex justify-center mt-12 gap-3">
              {Array.from({ length: Math.max(1, videoData.length - 2) }).map((_, index) => (
                <button
                  key={index}
                  onClick={() => setCurrentSlide(index)}
                  className={cn(
                    "w-4 h-4 rounded-full transition-all duration-300",
                    currentSlide === index
                      ? "bg-teal-500 scale-125 shadow-lg"
                      : "bg-gray-300 hover:bg-gray-400 hover:scale-110"
                  )}
                />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Video Modal */}
      {isVideoModalOpen && currentVideo && (
        <div className="fixed inset-0 bg-black/90 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="relative w-full max-w-5xl aspect-video bg-black rounded-3xl overflow-hidden shadow-2xl">
            {/* Close Button */}
            <button
              onClick={closeVideoModal}
              className="absolute top-6 right-6 z-30 w-12 h-12 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center hover:bg-white/30 transition-all duration-200 group"
            >
              <X className="w-7 h-7 text-white group-hover:scale-110 transition-transform" />
            </button>

            {/* Video Player */}
            <video
              className="w-full h-full object-cover"
              controls
              autoPlay
              playsInline
              poster="/images/video-poster.jpg"
            >
              <source src={currentVideo.videoUrl} type="video/mp4" />
              Your browser does not support the video tag.
            </video>

            {/* Video Info Overlay */}
            <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/90 via-black/50 to-transparent p-8">
              <h3 className="text-white font-bold text-2xl mb-3">{currentVideo.title}</h3>
              <p className="text-white/90 mb-6 text-lg">{currentVideo.description}</p>
              <button
                onClick={() => handleBuyItem(currentVideo.productId)}
                className="bg-teal-500 hover:bg-teal-600 text-white font-semibold py-3 px-8 rounded-xl transition-all duration-200 flex items-center gap-3 hover:scale-105 shadow-lg"
              >
                <ShoppingCart className="w-5 h-5" />
                Buy This Product
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default VideoSection; 