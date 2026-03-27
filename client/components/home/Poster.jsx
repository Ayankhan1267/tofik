"use client"

import React, { useEffect, useState } from 'react'
import Autoplay from "embla-carousel-autoplay"
import Image from 'next/image'
import Link from 'next/link'
import { useActiveBanner } from '@/hooks/useBanners'


import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@/components/ui/carousel"
import { Card, CardContent } from "@/components/ui/card"

const Poster = () => {
    const [api, setApi] = useState(null)
    const [current, setCurrent] = useState(0)

    const { data: apiBanners } = useActiveBanner()

    const banners = apiBanners && apiBanners.length > 0 ? apiBanners : []

    useEffect(() => {
        if (!api) return
        setCurrent(api.selectedScrollSnap())
        const onSelect = () => setCurrent(api.selectedScrollSnap())
        api.on("select", onSelect)
        return () => api.off("select", onSelect)
    }, [api])

    const getDesktopUrl = (b) => b.desktopImage?.url || b.image?.url || ''
    const getMobileUrl = (b) => b.mobileImage?.url || b.image?.url || ''
    const getAlt = (b) => b.desktopImage?.altText || b.image?.altText || b.title || 'Banner'
    const getLinkUrl = (b) => b.link?.url || null

    if (!banners.length) return null

    return (
        <div className='relative w-full'>
            <Carousel
                setApi={setApi}
                plugins={[Autoplay({ delay: 5000, stopOnInteraction: true })]}
                opts={{ loop: true }}
                className="w-full"
            >
                <CarouselContent>
                    {banners.map((banner, index) => {
                        const desktopUrl = getDesktopUrl(banner)
                        const mobileUrl = getMobileUrl(banner)
                        const linkUrl = getLinkUrl(banner)
                        const alt = getAlt(banner)

                        const content = (
                            <Card className="border-0 rounded-none">
                                <CardContent className="p-0 relative w-full">
                                    {/* Mobile: taller aspect ratio */}
                                    <div className="sm:hidden w-full" style={{ aspectRatio: '3/4' }}>
                                        <div className="relative w-full h-full">
                                            <Image
                                                src={mobileUrl}
                                                alt={alt}
                                                fill
                                                className="object-cover"
                                                priority={index === 0}
                                            />
                                        </div>
                                    </div>
                                    {/* Desktop: shorter aspect ratio */}
                                    <div className="hidden sm:block w-full" style={{ aspectRatio: '21/7' }}>
                                        <div className="relative w-full h-full">
                                            <Image
                                                src={desktopUrl}
                                                alt={alt}
                                                fill
                                                className="object-cover"
                                                priority={index === 0}
                                            />
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        )

                        return (
                            <CarouselItem key={banner._id || index}>
                                {linkUrl ? (
                                    <Link href={linkUrl} className="block cursor-pointer">{content}</Link>
                                ) : content}
                            </CarouselItem>
                        )
                    })}
                </CarouselContent>

                {/* Navigation Arrows */}
                {banners.length > 1 && (
                    <>
                        <CarouselPrevious className="absolute left-3 top-1/2 -translate-y-1/2 w-8 h-8 bg-white/80 hover:bg-white border-0 shadow-md rounded-full opacity-0 hover:opacity-100 transition-opacity [.group:hover_&]:opacity-100" />
                        <CarouselNext className="absolute right-3 top-1/2 -translate-y-1/2 w-8 h-8 bg-white/80 hover:bg-white border-0 shadow-md rounded-full opacity-0 hover:opacity-100 transition-opacity [.group:hover_&]:opacity-100" />
                    </>
                )}
            </Carousel>

            {/* Dots Indicator */}
            {banners.length > 1 && (
                <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5 z-10">
                    {banners.map((_, i) => (
                        <button
                            key={i}
                            onClick={() => api?.scrollTo(i)}
                            className={`rounded-full transition-all duration-300 ${
                                i === current
                                    ? 'w-5 h-1.5 bg-white shadow-md'
                                    : 'w-1.5 h-1.5 bg-white/60 hover:bg-white/80'
                            }`}
                        />
                    ))}
                </div>
            )}
        </div>
    )
}

export default Poster
