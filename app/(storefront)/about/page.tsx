import AboutBusinessToday from "@/components/about/AboutBusinessToday";
import AboutCTA from "@/components/about/AboutCTA";
import AboutGrowingWithCustomers from "@/components/about/AboutGrowingWithCustomers";
import AboutHero from "@/components/about/AboutHero";
import AboutHomeBeginning from "@/components/about/AboutHomeBeginning";
import AboutJourney from "@/components/about/AboutJourney";
import AboutMadeByUs from "@/components/about/AboutMadeByUs";
import AboutMoreThanStore from "@/components/about/AboutMoreThanStore";
import AboutNewBeginning from "@/components/about/AboutNewBeginning";
import AboutStats from "@/components/about/AboutStats";
import AboutValues from "@/components/about/AboutValues";
import AboutWholesaleJourney from "@/components/about/AboutWholesaleJourney";
import { createPublicClient } from "@/lib/supabase/public-server";
import type { Metadata } from "next";

export const revalidate = 86400;

const aboutDescription =
  "The story of Vaishnavi Collections — from a small beginning at home to a local shop in Palam, New Delhi, an online store serving customers across India, and handmade hair accessories for retail and wholesale.";

export const metadata: Metadata = {
  title: "Our Story",
  description: aboutDescription,
  keywords: [
    "Vaishnavi Collections",
    "Vaishnavi Collections Palam",
    "handmade hair accessories wholesale",
    "Laddu Gopal poshak and shringar",
    "home furnishings New Delhi",
    "online shopping India",
  ],
  alternates: { canonical: "/about" },
  openGraph: {
    type: "website",
    url: "/about",
    title: "Our Story | Vaishnavi Collections",
    description: aboutDescription,
    images: [
      {
        url: "/brands/vc-exterior.png",
        alt: "Vaishnavi Collections store in Palam, New Delhi",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Our Story | Vaishnavi Collections",
    description: aboutDescription,
    images: ["/brands/vc-exterior.png"],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default async function AboutPage() {
  const supabase = createPublicClient();

  const { data: categories } = await supabase
    .from("product_categories")
    .select("id, name, slug, description, image_url, sort_order")
    .eq("category_type", "PRODUCT")
    .eq("active", true)
    .is("parent_id", null)
    .not("image_url", "is", null)
    .order("sort_order", { ascending: true })
    .limit(10);

  return (
    <main className="overflow-hidden bg-[#F8F6F1] text-[#0B1F3A]">
      <AboutHero />
      <AboutStats />
      <AboutJourney />
      <AboutHomeBeginning />
      <AboutNewBeginning />
      <AboutGrowingWithCustomers categories={categories ?? []} />
      <AboutMadeByUs />
      <AboutBusinessToday />
      <AboutWholesaleJourney />
      <AboutValues />
      <AboutMoreThanStore />
      <AboutCTA />
    </main>
  );
}
