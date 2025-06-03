import Carousel from "../components/Carousel";
import Bestsellers from "../components/Bestsellers";
import OfferBanner from "../components/OfferBanner";
import NewArrivals from "../components/NewArrivals";
import VideoSection from "../components/VideoSection";
import AboutUs from "../components/AboutUs";
import Testimonials from "../components/Testimonials";

export default function Home() {
  return (
    <main className="min-h-screen bg-gray-50">
      {/* Hero Carousel */}
      <Carousel />
      
      {/* Bestsellers Section */}
      <Bestsellers />

      {/* Offer Banner */}
      <OfferBanner />

      {/* New Arrivals Section */}
      <NewArrivals />

      {/* Watch It Love It Video Section */}
      <VideoSection />

      {/* About Us Section */}
      <AboutUs />

      {/* Testimonials Section */}
      <Testimonials />
    </main>
  );
}
