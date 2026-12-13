import { getAppSettings } from "@/lib/settings/queries";
import LogoCloud, { type LogoMarqueeItem } from "@/components/LogoCloud/LogoCloud";

function safeExternalUrl(value: string | null | undefined): string | null {
  if (!value) return null;

  try {
    const url = new URL(value);
    if (url.protocol !== "https:" && url.protocol !== "http:") return null;
    return url.toString();
  } catch {
    return null;
  }
}

export default async function InstagramGallery() {
  const settings = await getAppSettings();

  const candidates: LogoMarqueeItem[] = [
    {
      name: "Instagram",
      icon: "/brands/Instagram.png",
      href: settings?.instagram_enabled ? safeExternalUrl(settings?.instagram_url) : null,
      action: "Follow on Instagram",
    },
    {
      name: "Facebook",
      icon: "/brands/fb.png",
      href: settings?.facebook_enabled ? safeExternalUrl(settings?.facebook_url) : null,
      action: "Follow on Facebook",
    },
    {
      name: "YouTube",
      icon: "/brands/youtube.png",
      href: settings?.youtube_enabled ? safeExternalUrl(settings?.youtube_url) : null,
      action: "Watch on YouTube",
    },
    {
      name: "Google Business",
      icon: "/brands/google-business.png",
      href: settings?.google_review_enabled
        ? safeExternalUrl(settings?.google_review_url) || safeExternalUrl(settings?.google_business_url)
        : null,
      action: "View Google Business Profile",
    },
  ];

  const activeLinks = candidates.filter((item) => Boolean(item.href));
  if (!activeLinks.length) return null;

  return (
    <LogoCloud
      title="Connect with Vaishnavi Collections"
      eyebrow="Follow our journey"
      items={activeLinks}
      suffixLabel="as seen on"
      reverse
      variant="dark"
      duration={34}
    />
  );
}
