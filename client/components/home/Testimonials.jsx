'use client'

import { Star } from 'lucide-react'
import Image from 'next/image'
import { Heading } from '../ui/heading'
import { Carousel, CarouselContent, CarouselItem } from '@/components/ui/carousel'

const Testimonials = () => {
    const testimonials = [
        {
            id: 1,
            name: 'Mukul Parmar',
            image: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&h=150&fit=crop&crop=face',
            rating: 5,
            review: "My hair used to feel dry and frizzy, but the repair mask brought it back to life. It's soft, shiny, and smells amazing! Highly recommend for anyone with damaged hair."
        },
        {
            id: 2,
            name: 'Komal Singh',
            image: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&h=150&fit=crop&crop=face',
            rating: 5,
            review: "I've struggled with acne for years, but after using this serum for just three weeks, my skin looks smoother and clearer than ever. I finally feel confident going makeup-free!"
        },
        {
            id: 3,
            name: 'Somya Jain',
            image: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&h=150&fit=crop&crop=face',
            rating: 5,
            review: "The foundation blends like a dream and lasts all day even through the humid weather! It's now a staple in my makeup bag. Perfect coverage without feeling heavy."
        }
    ]

    const TestimonialCard = ({ testimonial }) => (
        <div className="relative pt-16 h-[320px]">
            {/* Avatar that pops out from the card */}
            <div className="absolute top-6 left-1/2 transform -translate-x-1/2 w-20 h-20 z-50">
                <div className="w-full h-full rounded-full border-4 border-white shadow-lg bg-white overflow-hidden">
                    <Image
                        src={testimonial.image}
                        alt={testimonial.name}
                        fill
                        className="object-cover rounded-full"
                        unoptimized
                    />
                </div>
            </div>

            <div className="bg-[#D4F2F4] rounded-2xl p-8 pt-16 shadow-sm h-full flex flex-col">
                <h3 className="font-semibold text-lg text-gray-900 text-center mb-2">{testimonial.name}</h3>
                <div className="flex items-center justify-center gap-1 mb-4">
                    {[...Array(testimonial.rating)].map((_, index) => (
                        <Star
                            key={index}
                            className="w-5 h-5 fill-yellow-400 text-yellow-400"
                        />
                    ))}
                </div>
                <p className="leading-relaxed text-center text-sm font-medium text-gray-700 flex-1 flex items-center justify-center">
                    "{testimonial.review}"
                </p>
            </div>
        </div>
    )

    return (
        <section className="py-4 sm:py-16 lg:py-20 bg-white overflow-hidden">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <Heading className='mb-2 max-sm:text-3xl' title="Our Loved's One" />
            </div>

            {/* Mobile Carousel */}
            <div className="sm:hidden mt-2">
                <Carousel
                    opts={{
                        align: 'start',
                        loop: true
                    }}
                    className="w-full">
                    <CarouselContent className="-ml-4">
                        {testimonials.map((testimonial, index) => (
                            <CarouselItem
                                key={index}
                                className="basis-[90%] pl-4">
                                <TestimonialCard testimonial={testimonial} />
                            </CarouselItem>
                        ))}
                    </CarouselContent>
                </Carousel>
            </div>

            {/* Desktop Grid */}
            <div className="hidden sm:grid grid-cols-1 md:grid-cols-3 gap-8 mt-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                {testimonials.map((testimonial) => (
                    <TestimonialCard
                        key={testimonial.id}
                        testimonial={testimonial}
                    />
                ))}
            </div>
        </section>
    )
}

export default Testimonials
