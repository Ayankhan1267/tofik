import Carousel from "@/components/home/Carousel";
import Bestsellers from "@/components/home/Bestsellers";
import OfferBanner from "@/components/home/OfferBanner";
import NewArrivals from "@/components/home/NewArrivals";
import VideoSection from "@/components/home/VideoSection";
import AboutUs from "@/components/home/AboutUs";
import Testimonials from "@/components/home/Testimonials";

export default function Home() {
  return (
    <main className="min-h-screen ">
      {/* Hero Carousel */}
      <Carousel />
      
      {/* Bestsellers Section */}
      <Bestsellers />

      {/* Offer Banner */}
      <OfferBanner />

      {/* New Arrivals Section */}
      <NewArrivals />

          {/* About Us Section */}
      <AboutUs />

         {/* Testimonials Section */}
      <Testimonials />

      {/* Watch It Love It Video Section */}
      <VideoSection />

  

   
    </main>
  );
}
