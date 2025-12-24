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
            desktopSrc: '/posters/MOISNEW.png',
            mobileSrc: '/posters/MOISMOBILE.png',
            alt: 'Description for image 1'
        },
        {
            desktopSrc: '/posters/masoor.png',
            mobileSrc: '/posters/masoormobile.png',
            alt: 'Description for image 2'
        },
        {
            desktopSrc: '/posters/skinbanner.png',
            mobileSrc: '/posters/skinmobile.png',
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

