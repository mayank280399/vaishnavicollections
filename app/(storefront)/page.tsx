import HeroBanner from "@/components/HeroBanner/HeroBanner";
import FeaturedCategories from "@/components/FeaturedCategories/FeaturedCategories";
import FeaturedProducts from "@/components/FeaturedProducts/FeaturedProducts";
import CustomOrderBanner from "@/components/CustomOrderBanner/CustomOrderBanner";
import WholesaleManufacturingBanner from "@/components/WholesaleManufacturingBanner/WholesaleManufacturingBanner";
import WhyChooseUs from "@/components/WhyChooseUs/WhyChooseUs";
import ShopByNeed from "@/components/ShopByNeed/ShopByNeed";
import VCRewardsHomeBanner from "@/components/VCRewardsHomeBanner/VCRewardsHomeBanner";
import Testimonials from "@/components/Testimonials/Testimonials";
import MarketplaceMarquee from "@/components/MarketplaceMarquee/MarketplaceMarquee";
import InstagramGallery from "@/components/InstagramGallery/InstagramGallery";
import CallToAction from "@/components/CallToAction/CallToAction";
import type { Metadata } from "next";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: "Vaishnavi Collections | Shop Online & Wholesale Hair Accessories",
  description:
    "Shop Laddu Gopal poshak, home décor, jewellery, beauty products and handmade hair accessories at Vaishnavi Collections. Retail shopping and wholesale enquiries welcome. Pan-India delivery.",
  alternates: { canonical: "/" },
};

export default function Home() {
  return (
    <main className="overflow-hidden bg-[#fbfaf7]">
      <HeroBanner />
      <FeaturedCategories />
      <WholesaleManufacturingBanner />
      <CustomOrderBanner />
      <FeaturedProducts />
      <ShopByNeed />
      <WhyChooseUs />
      <VCRewardsHomeBanner />
      <Testimonials />
      <MarketplaceMarquee />
      {/* <InstagramGallery /> */}
      <CallToAction />
    </main>
  );
}
