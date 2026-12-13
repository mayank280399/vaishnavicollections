import HeroBanner from "@/components/HeroBanner/HeroBanner";
import FeaturedCategories from "@/components/FeaturedCategories/FeaturedCategories";
import FeaturedProducts from "@/components/FeaturedProducts/FeaturedProducts";
import WholesaleManufacturingBanner from "@/components/WholesaleManufacturingBanner/WholesaleManufacturingBanner";
import WhyChooseUs from "@/components/WhyChooseUs/WhyChooseUs";
import Testimonials from "@/components/Testimonials/Testimonials";
import MarketplaceMarquee from "@/components/MarketplaceMarquee/MarketplaceMarquee";
import InstagramGallery from "@/components/InstagramGallery/InstagramGallery";
import DeliveryReachMap, { type DeliveryLocation } from "@/components/DeliveryReachMap/DeliveryReachMap";
import { createPublicClient } from "@/lib/supabase/public-server";
import type { Metadata } from "next";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Vaishnavi Collections | Shop Online & Wholesale Hair Accessories",
  description:
    "Shop Laddu Gopal poshak, home décor, jewellery, beauty products and handmade hair accessories at Vaishnavi Collections. Retail shopping and wholesale enquiries welcome. Pan-India delivery.",
  alternates: { canonical: "/" },
};

export default async function Home() {
  const supabase = createPublicClient();
  const { data } = await supabase
    .from("delivery_locations")
    .select("id, city, state, latitude, longitude")
    .eq("is_delivered", true)
    .eq("is_public", true)
    .order("city", { ascending: true });

  const deliveryLocations = (data ?? []) as DeliveryLocation[];

  return (
    <main className="overflow-hidden bg-[#fbfaf7]">
      <HeroBanner />
      <InstagramGallery />
      <FeaturedCategories />
      <DeliveryReachMap locations={deliveryLocations} />
      <WholesaleManufacturingBanner />
      <FeaturedProducts />
      <WhyChooseUs />
      <Testimonials />
      <MarketplaceMarquee />
    </main>
  );
}
