'use client';

import { Star } from 'lucide-react';
import Image from 'next/image';

const Testimonials = () => {
  const testimonials = [
    {
      id: 1,
      name: 'Mukul Parmar',
      image: '/images/testimonial-1.jpg',
      rating: 5,
      review: "My hair used to feel dry and frizzy, but the repair mask brought it back to life. It's soft, shiny, and smells amazing!"
    },
    {
      id: 2,
      name: 'Komal Singh',
      image: '/images/testimonial-2.jpg',
      rating: 5,
      review: "I've struggled with acne for years, but after using this serum for just three weeks, my skin looks smoother and clearer than ever. I finally feel confident going makeup-free!"
    },
    {
      id: 3,
      name: 'Somya Jain',
      image: '/images/testimonial-3.jpg',
      rating: 5,
      review: "The foundation blends like a dream and lasts all day even through the humid weather! It's now a staple in my makeup bag."
    }
  ];

  const TestimonialCard = ({ testimonial }) => (
    <div className="bg-gradient-to-br from-teal-50 to-cyan-50 rounded-3xl p-8 shadow-sm hover:shadow-md transition-all duration-300 hover:-translate-y-1 border border-teal-100/50">
      {/* Profile Section */}
      <div className="flex flex-col items-center mb-6">
        <div className="relative w-20 h-20 mb-4">
          {/* Profile Image Placeholder */}
          <div className="w-full h-full bg-gradient-to-br from-teal-200 to-cyan-200 rounded-full flex items-center justify-center border-4 border-white shadow-lg">
            <span className="text-2xl text-teal-600">👤</span>
          </div>
          {/* You can replace with actual image */}
          {/* <Image
            src={testimonial.image}
            alt={testimonial.name}
            fill
            className="object-cover rounded-full"
          /> */}
        </div>
        
        <h3 className="font-semibold text-lg text-gray-900 mb-2">{testimonial.name}</h3>
        
        {/* Star Rating */}
        <div className="flex items-center gap-1">
          {[...Array(testimonial.rating)].map((_, index) => (
            <Star key={index} className="w-5 h-5 fill-yellow-400 text-yellow-400" />
          ))}
        </div>
      </div>

      {/* Review Text */}
      <div className="text-center">
        <p className="text-gray-700 leading-relaxed text-sm lg:text-base">
          "{testimonial.review}"
        </p>
      </div>
    </div>
  );

  return (
    <section className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
            What our Users says
          </h2>
          <p className="text-gray-600 max-w-2xl mx-auto text-lg">
            Real stories from real customers who have transformed their skincare routine with Rabt Naturals.
          </p>
        </div>

        {/* Testimonials Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {testimonials.map((testimonial) => (
            <TestimonialCard key={testimonial.id} testimonial={testimonial} />
          ))}
        </div>


      </div>
    </section>
  );
};

export default Testimonials; 