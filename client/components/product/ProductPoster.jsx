"use client"

import React, { useCallback, useEffect, useState } from 'react'
import Autoplay from "embla-carousel-autoplay"
import Image from 'next/image'

import { Card, CardContent } from "@/components/ui/card"
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel"

const ProductPoster = () => {
  const [api, setApi] = useState(null)
  const [current, setCurrent] = useState(0)

  const images = [
        {
            desktopSrc: '/posters/1.jpg',
            mobileSrc: '/posters/1mobile.jpg',
            alt: 'Description for image 1'
        },
        {
            desktopSrc: '/posters/2.jpg',
            mobileSrc: '/posters/2mobile.jpg',
            alt: 'Description for image 2'
        },
        {
            desktopSrc: '/posters/3.jpg',
            mobileSrc: '/posters/3mobile.jpg',
            alt: 'Description for image 2'
        }
    ];

  useEffect(() => {
    if (!api) {
      return
    }

    setCurrent(api.selectedScrollSnap())

    const onSelect = () => {
      setCurrent(api.selectedScrollSnap())
    }

    api.on("select", onSelect)

    return () => {
      api.off("select", onSelect)
    }
  }, [api])

  return (
    <div className='relative w-full'>
      <Carousel
        setApi={setApi}
        plugins={[Autoplay({ delay: 5000, stopOnInteraction: true })]}
        opts={{ loop: true }}
        className="w-full"
      >
        <CarouselContent>
          {images?.map((image, index) => (
            <CarouselItem key={index}>
              <Card className="border-0 rounded-none">
                <CardContent className="flex p-0 items-center justify-center aspect-[21/6] sm:aspect-[21/6] relative">
                  {/* Mobile Image */}
                  <Image src={image.mobileSrc} alt={image.alt} fill className="object-cover sm:hidden" />
                  {/* Desktop Image */}
                  <Image src={image.desktopSrc} alt={image.alt} fill className="object-cover hidden sm:block" />
                </CardContent>
              </Card>
            </CarouselItem>
          ))}
        </CarouselContent>
        <CarouselPrevious className="absolute left-4" />
        <CarouselNext className="absolute right-4" />
      </Carousel>
    </div>
  )
}

export default ProductPoster
