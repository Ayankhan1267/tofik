import Bestsellers from '@/components/home/Bestsellers'
import NewArrivals from '@/components/home/NewArrivals'
import VideoSection from '@/components/home/VideoSection'
import AboutUs from '@/components/home/AboutUs'
import Testimonials from '@/components/home/Testimonials'
import HeaderCategories from '@/components/common/HeaderCategories'
import Poster from '@/components/home/Poster'
import IngredientShowcase from '@/components/home/IngredientShowcase'
import HeroSection from '@/components/home/HeroSection'
import TrustBar from '@/components/home/TrustBar'
import AIBenefitsSection from '@/components/home/AIBenefitsSection'
import CustomerFavorites from '@/components/home/CustomerFavorites'
import ShopByConcern from '@/components/home/ShopByConcern'
import Combos from '@/components/home/Combos'
import HomePopups from '@/components/home/HomePopups'

export const metadata = {
    title: 'Rabt Naturals — Skincare Rooted in Indian Tradition',
    description: 'Natural skincare powered by masoor dal, moong dal, chana, oats & ancient Indian grains. Clinically tested. No harmful chemicals. Free skin analysis. Shop now.',
    keywords: 'natural skincare India, masoor dal face wash, Indian grain skincare, ayurvedic skincare, rabt naturals, skin analysis AI',
    openGraph: {
        title: 'Rabt Naturals — Skincare Rooted in Indian Tradition',
        description: 'Natural skincare powered by masoor dal, moong dal, chana, oats & ancient Indian grains. Clinically tested. No harmful chemicals.',
        url: 'https://rabtnaturals.com',
        siteName: 'Rabt Naturals',
        images: [{ url: 'https://rabtnaturals.com/og-image.jpg', width: 1200, height: 630 }],
        locale: 'en_IN',
        type: 'website',
    },
    twitter: {
        card: 'summary_large_image',
        title: 'Rabt Naturals — Skincare Rooted in Indian Tradition',
        description: 'Natural skincare powered by masoor dal, moong dal, chana, oats & ancient Indian grains.',
        images: ['https://rabtnaturals.com/og-image.jpg'],
    },
    alternates: {
        canonical: 'https://rabtnaturals.com',
    },
}

export default function Home() {
    return (
        <main className="min-h-screen">
            <HomePopups />
            <HeroSection />
            <TrustBar />
            <HeaderCategories />
            <Poster />
            <CustomerFavorites />
            <AIBenefitsSection />
            <ShopByConcern />
            <Bestsellers />
            <NewArrivals />
            <IngredientShowcase />
            <VideoSection />
            <Combos />
            <Testimonials />
            <AboutUs />
        </main>
    )
}
