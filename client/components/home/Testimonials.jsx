'use client';

import { Star } from 'lucide-react';
import Image from 'next/image';

const Testimonials = () => {
  const testimonials = [
    {
      id: 1,
      name: 'Mukul Parmar',
      image: '/images/avatar.png',
      rating: 5,
      review: "My hair used to feel dry and frizzy, but the repair mask brought it back to life. It's soft, shiny, and smells amazing!"
    },
    {
      id: 2,
      name: 'Komal Singh',
      image: '/images/avatar.png',
      rating: 5,
      review: "I've struggled with acne for years, but after using this serum for just three weeks, my skin looks smoother and clearer than ever. I finally feel confident going makeup-free!"
    },
    {
      id: 3,
      name: 'Somya Jain',
      image: '/images/avatar.png',
      rating: 5,
      review: "The foundation blends like a dream and lasts all day even through the humid weather! It's now a staple in my makeup bag."
    }
  ];

  const TestimonialCard = ({ testimonial }) => (
    <div className="relative pt-10 mt-10">
      {/* Avatar that pops out from the card */}
      <div className="absolute top-0 left-1/2 transform -translate-x-1/2 w-20 h-20 z-50" >
        <div className="w-full h-full rounded-full border-4 border-white shadow-lg bg-white overflow-hidden">
          {/* Replace with actual image when available */}
          <div className="w-full h-full bg-gradient-to-br from-teal-200 to-cyan-200 flex items-center justify-center">
            <span className="text-2xl text-teal-600">👤</span>
          </div>
          <Image
            src={testimonial.image}
            alt={testimonial.name}
            fill
            className="object-cover rounded-full"
          />
        </div>
      </div>
      
      {/* Card content */}
      <div className="bg-[#D4F2F4] rounded-md p-8 pt-12 shadow-sm hover:shadow-md transition-all duration-300 hover:-translate-y-1">
        {/* Name */}
        <h3 className="font-semibold text-lg text-gray-900 text-center mb-2">{testimonial.name}</h3>
        
        {/* Star Rating */}
        <div className="flex items-center justify-center gap-1 mb-4">
          {[...Array(testimonial.rating)].map((_, index) => (
            <Star key={index} className="w-5 h-5 fill-yellow-300 text-yellow-300" />
          ))}
        </div>

        {/* Review Text */}
        <p className=" leading-relaxed text-left text-sm font-light">
          "{testimonial.review}"
        </p>
      </div>
    </div>
  );

  return (
    <section className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center ">
          <h2 className="text-4xl font-semibold text-gray-900">
            What our Users says
          </h2>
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