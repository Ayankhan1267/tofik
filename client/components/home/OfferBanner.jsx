import Image from 'next/image';

const OfferBanner = () => {
  return (
    <section className="py-8 ">
   
          <div className="relative w-full aspect-[16/6] md:aspect-[21/6]">
            <Image
              src="/images/offer-banner.png"
              alt="Special Offer - Rabt Naturals"
              fill
              className="object-contain"
              priority
            />
          </div>
          
   
    </section>
  );
};

export default OfferBanner; 