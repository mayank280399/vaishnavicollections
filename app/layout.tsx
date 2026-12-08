import type { Metadata, Viewport } from "next";
import "./globals.css";
import { ServiceWorkerRegistration } from "@/components/pwa/service-worker-registration";
import { GA4Tracking } from "@/components/analytics/ga4-tracking";
import { getSiteUrl } from "@/lib/site-url";

const siteUrl = getSiteUrl();

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  verification: {
    google: "ojJXy2jaFiCgc0NSQh9Ky9hYFIjKZBHBVdXPf2YpPCI",
  },
  applicationName: "Vaishnavi Collections",
  title: {
    default: "Vaishnavi Collections | Laddu Gopal Poshak, Shringar & Home Décor",
    template: "%s | Vaishnavi Collections",
  },
  description:
    "Shop Laddu Gopal Ji poshak and shringar, home décor, cosmetics, beauty products, handmade hair accessories and more from Vaishnavi Collections. Pan India shipping available.",
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    title: "VC Collections",
    statusBarStyle: "black-translucent",
  },
  icons: {
    icon: [
      { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
      { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
      { url: "/android-chrome-192x192.png", sizes: "192x192", type: "image/png" },
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
  openGraph: {
    type: "website",
    siteName: "Vaishnavi Collections",
    title: "Vaishnavi Collections | Laddu Gopal Poshak, Shringar & Home Décor",
    description: "Shop Laddu Gopal Ji poshak and shringar, home décor, cosmetics, beauty products and handmade accessories. Pan India shipping available.",
    images: [
      {
        url: "/vc-round-logo.png",
        width: 1200,
        height: 1200,
        alt: "Vaishnavi Collections",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Vaishnavi Collections | Laddu Gopal Poshak, Shringar & Home Décor",
    description: "Shop Laddu Gopal Ji poshak and shringar, home décor, cosmetics, beauty products and handmade accessories. Pan India shipping available.",
    images: ["/vc-round-logo.png"],
  },
};

const siteStructuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${siteUrl}/#organization`,
      name: "Vaishnavi Collections",
      url: siteUrl,
      logo: {
        "@type": "ImageObject",
        url: `${siteUrl}/vc-round-logo.png`,
      },
      sameAs: [
        "https://www.instagram.com/vaishnavicollectionsofficial/",
      ],
      hasMerchantReturnPolicy: {
        "@type": "MerchantReturnPolicy",
        "@id": `${siteUrl}/#return-policy`,
        applicableCountry: "IN",
        returnPolicyCategory: "https://schema.org/MerchantReturnFiniteReturnWindow",
        merchantReturnDays: 3,
        merchantReturnLink: `${siteUrl}/refund-returns`,
      },
      hasShippingService: {
        "@type": "ShippingService",
        "@id": `${siteUrl}/#shipping-service`,
        name: "Standard Pan-India Shipping",
        description: "Shipping charges, if any, are shown at checkout or communicated before order confirmation. Orders are generally processed within 1–3 business days after payment confirmation; delivery after dispatch generally takes 3–7 business days depending on location and courier service.",
        fulfillmentType: "https://schema.org/FulfillmentTypeDelivery",
        handlingTime: {
          "@type": "ServicePeriod",
          duration: {
            "@type": "QuantitativeValue",
            minValue: 1,
            maxValue: 3,
            unitCode: "DAY",
          },
        },
        shippingConditions: {
          "@type": "ShippingConditions",
          shippingDestination: {
            "@type": "DefinedRegion",
            addressCountry: "IN",
          },
          transitTime: {
            "@type": "ServicePeriod",
            duration: {
              "@type": "QuantitativeValue",
              minValue: 3,
              maxValue: 7,
              unitCode: "DAY",
            },
          },
        },
      },
    },
    {
      "@type": "WebSite",
      "@id": `${siteUrl}/#website`,
      url: siteUrl,
      name: "Vaishnavi Collections",
      publisher: {
        "@id": `${siteUrl}/#organization`,
      },
      inLanguage: "en-IN",
    },
  ],
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#071A35",
  colorScheme: "light",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <GA4Tracking gaId={process.env.NEXT_PUBLIC_GA_ID} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(siteStructuredData).replace(/</g, "\\u003c"),
          }}
        />
        {children}
        <ServiceWorkerRegistration />
      </body>
    </html>
  );
}
