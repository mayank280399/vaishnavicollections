import LogoCloud, { type LogoMarqueeItem } from "@/components/LogoCloud/LogoCloud";

const marketplaceItems: LogoMarqueeItem[] = [
  {
    name: "Amazon",
    icon: "/brands/amazon.png",
    // Replace this search URL with the direct Vaishnavi Collections Amazon storefront URL when available.
    href: "https://www.amazon.in/s?k=Vaishnavi+Collections",
    action: "Find our products on Amazon",
    status: "active",
  },
  {
    name: "Flipkart",
    icon: "/brands/flipkart.png",
    status: "coming-soon",
  },
  {
    name: "Meesho",
     icon: "/brands/meesho.png",
    status: "coming-soon",
  },
];

export default function MarketplaceMarquee() {
  return (
    <LogoCloud
      title="Shop Vaishnavi Collections"
      eyebrow="Also shop on"
      items={marketplaceItems}
      suffixLabel="also shop on"
      variant="light"
      duration={10}
    />
  );
}
