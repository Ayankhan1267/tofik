import Carousel from '@/components/home/Carousel'
import Bestsellers from '@/components/home/Bestsellers'
import OfferBanner from '@/components/home/OfferBanner'
import NewArrivals from '@/components/home/NewArrivals'
import CustomerFavorites from '@/components/home/CustomerFavorites'
import VideoSection from '@/components/home/VideoSection'
import AboutUs from '@/components/home/AboutUs'
import Testimonials from '@/components/home/Testimonials'
import HeaderCategories from '@/components/common/HeaderCategories'
import Combos from '@/components/home/Combos'

export default function Home() {
    return (
        <main className="min-h-screen ">
            <HeaderCategories />
            <Carousel />
            <CustomerFavorites />
            <Bestsellers />

            <OfferBanner />
            <NewArrivals />
            <Combos />
            <AboutUs />
            <Testimonials />
            <VideoSection />
        </main>
    )
}

