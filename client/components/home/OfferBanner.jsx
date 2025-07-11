import Image from 'next/image'

const OfferBanner = () => {
    return (
        <section className="hidden md:block  ">
            <div className="w-full h-full ">
                <Image
                    src="/images/offer-banner.png"
                    alt="Special Offer - Rabt Naturals"
                    width={1000}
                    height={1000}
                    className="object-cover w-full h-full"
                    priority
                />
            </div>
        </section>
    )
}
export default OfferBanner
