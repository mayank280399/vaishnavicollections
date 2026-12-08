/**
 * Canonical origin for this deployment.
 * Configure SITE_URL independently in Vercel Production, Preview, and local environments.
 */
export function getSiteUrl(): string {
  const configuredUrl = process.env.SITE_URL?.trim();

  if (configuredUrl) {
    const parsed = new URL(configuredUrl);
    if (parsed.pathname !== "/" || parsed.search || parsed.hash) {
      throw new Error("SITE_URL must be an origin without a path, query, or hash.");
    }
    return parsed.origin;
  }

  if (process.env.VERCEL_ENV === "production") {
    throw new Error("SITE_URL must be configured for the Production environment.");
  }

  if (process.env.VERCEL_URL) {
    return new URL(`https://${process.env.VERCEL_URL}`).origin;
  }

  return process.env.NEXT_PUBLIC_SITE_URL?.trim()
    ? new URL(process.env.NEXT_PUBLIC_SITE_URL).origin
    : "http://localhost:3000";
}
