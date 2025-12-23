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
import ShopByConcern from '@/components/home/ShopByConcern'
import Poster from '@/components/home/Poster'

export default function Home() {

    const posterImages = [
        {
            desktopSrc: '/posters/te.png',
            mobileSrc: '/posters/temobile.png',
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

    return (
        <main className="min-h-screen">
            <HeaderCategories />
            {/* <Carousel /> */}
            <Poster images={posterImages}/>
            <CustomerFavorites />
            <Poster images={posterImages}/>
            <Bestsellers />
            {/* <OfferBanner /> */}
            <NewArrivals />
            <ShopByConcern />
            <VideoSection />
            <Combos />
            <AboutUs />
            <Testimonials />
        </main>
    )
}

