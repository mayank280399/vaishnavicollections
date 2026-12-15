import ContactHero from "@/components/contact/ContactHero";
import ContactChannels from "@/components/contact/ContactChannels";
import ContactEnquiryPaths from "@/components/contact/ContactEnquiryPaths";
import ContactVisitStore from "@/components/contact/ContactVisitStore";
import ContactHelp from "@/components/contact/ContactHelp";
import ContactFAQs from "@/components/contact/ContactFAQs";
import ContactCTA from "@/components/contact/ContactCTA";
import Testimonials from "@/components/Testimonials/Testimonials";
import { createPublicClient } from "@/lib/supabase/public-server";
import { getSiteUrl } from "@/lib/site-url";
import type { Metadata } from "next";

export const revalidate = 86400;

const contactDescription =
  "Contact Vaishnavi Collections in Palam, New Delhi for product enquiries, online orders, handmade scrunchies and hair accessories wholesale, bulk orders and store visits. Message us on WhatsApp.";

export const metadata: Metadata = {
  title: "Contact Vaishnavi Collections | Product & Wholesale Enquiries in Palam",
  description: contactDescription,
  keywords: [
    "Vaishnavi Collections contact",
    "Vaishnavi Collections Palam Delhi",
    "handmade hair accessories wholesale enquiry",
    "scrunchies wholesale supplier Delhi",
    "bulk hair accessories enquiry India",
    "Laddu Gopal poshak product enquiry",
    "home furnishing shop Palam",
    "contact online shopping store Delhi",
  ],
  alternates: { canonical: "/contact" },
  openGraph: {
    type: "website",
    url: "/contact",
    title: "Contact Vaishnavi Collections | Palam, New Delhi",
    description: contactDescription,
    images: [
      {
        url: "/brands/vc-exterior.png",
        alt: "Vaishnavi Collections shop in Palam, New Delhi",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Contact Vaishnavi Collections | Palam, New Delhi",
    description: contactDescription,
    images: ["/brands/vc-exterior.png"],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default async function ContactPage() {
  const supabase = createPublicClient();

  const { data: settings, error } = await supabase
    .from("public_store_settings")
    .select("*")
    .maybeSingle();

  if (error) {
    console.error("Contact settings error:", error);
  }

  const fullAddress = [
    settings?.address_line_1,
    settings?.city,
    settings?.state,
    settings?.postal_code,
  ]
    .filter(Boolean)
    .join(", ");

  const hasBusinessHours =
    settings?.business_hours_enabled &&
    [
      settings?.monday_open,
      settings?.tuesday_open,
      settings?.wednesday_open,
      settings?.thursday_open,
      settings?.friday_open,
      settings?.saturday_open,
      settings?.sunday_open,
    ].some(Boolean);

  const contactData = {
    businessName:
      settings?.shop_name ||
      settings?.app_name ||
      "Vaishnavi Collections",
    phone: settings?.primary_phone || "",
    whatsapp:
      settings?.whatsapp_number ||
      settings?.primary_phone ||
      "",
    instagram: settings?.instagram_enabled
      ? settings?.instagram_url || ""
      : "",
    address:
      fullAddress ||
      "Gali No. 32, Indira Park, Kailash Puri, Palam, New Delhi, Delhi, 110046",
    mapsUrl: settings?.google_business_url || "",
    hours: hasBusinessHours
      ? "Please contact us for today's store timings."
      : "Contact us for current store timings.",
    madeToOrderEnabled:
      settings?.order_preparation_enabled ?? false,
    madeToOrderMessage: settings?.order_preparation_enabled
      ? "Selected products can be prepared on order according to size, design and your requirements. Send us your requirement and we will be happy to discuss it with you."
      : "",
    panIndiaShipping:
      settings?.pan_india_shipping_enabled ?? false,
  };

  const siteUrl = getSiteUrl();
  const contactStructuredData = {
    "@context": "https://schema.org",
    "@type": "ContactPage",
    "@id": `${siteUrl}/contact#contact-page`,
    url: `${siteUrl}/contact`,
    name: "Contact Vaishnavi Collections",
    description: contactDescription,
    isPartOf: { "@id": `${siteUrl}/#website` },
    about: {
      "@type": "LocalBusiness",
      "@id": `${siteUrl}/#organization`,
      name: contactData.businessName,
      url: siteUrl,
      ...(contactData.phone ? { telephone: contactData.phone } : {}),
      address: {
        "@type": "PostalAddress",
        streetAddress: contactData.address,
        addressLocality: settings?.city || "New Delhi",
        addressRegion: settings?.state || "Delhi",
        postalCode: settings?.postal_code || "110046",
        addressCountry: "IN",
      },
      ...(contactData.mapsUrl ? { hasMap: contactData.mapsUrl } : {}),
      ...(contactData.instagram ? { sameAs: [contactData.instagram] } : {}),
    },
  };

  return (
    <main className="overflow-hidden bg-[#F8F6F1] text-[#0B1F3A]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(contactStructuredData).replace(/</g, "\\u003c"),
        }}
      />

      <ContactHero data={contactData} />
      <ContactEnquiryPaths data={contactData} />
      <ContactChannels data={contactData} />
      <ContactVisitStore data={contactData} />

      {contactData.madeToOrderEnabled && (
        <ContactHelp data={contactData} />
      )}

      <Testimonials variant="compact" />

      <ContactFAQs
        panIndiaShipping={contactData.panIndiaShipping}
        madeToOrderEnabled={contactData.madeToOrderEnabled}
      />
      <ContactCTA data={contactData} />
    </main>
  );
}
