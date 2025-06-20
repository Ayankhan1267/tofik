import Carousel from '@/components/home/Carousel'
import Bestsellers from '@/components/home/Bestsellers'
import OfferBanner from '@/components/home/OfferBanner'
import NewArrivals from '@/components/home/NewArrivals'
import VideoSection from '@/components/home/VideoSection'
import AboutUs from '@/components/home/AboutUs'
import Testimonials from '@/components/home/Testimonials'

export default function Home() {
    return (
        <main className="min-h-screen ">
            <Carousel />

            <Bestsellers />

            <OfferBanner />

            <NewArrivals />

            <AboutUs />

            <Testimonials />

            <VideoSection />
        </main>
    )
}
