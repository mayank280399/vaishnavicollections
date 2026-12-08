import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { getSiteUrl } from "@/lib/site-url";

export async function middleware(request: NextRequest) {
  // Keep Preview and local deployments isolated. In Production, every alias
  // is permanently redirected to the canonical origin configured in SITE_URL.
  if (process.env.VERCEL_ENV === "production") {
    const canonicalUrl = new URL(getSiteUrl());
    if (request.nextUrl.hostname !== canonicalUrl.hostname) {
      const destination = new URL(
        `${request.nextUrl.pathname}${request.nextUrl.search}`,
        canonicalUrl,
      );
      return NextResponse.redirect(destination, 308);
    }
  }

  const pathname = request.nextUrl.pathname;

  // Session refresh and role checks are needed only for the admin area.
  if (!pathname.startsWith("/admin")) {
    return NextResponse.next();
  }

  let response = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => {
            request.cookies.set(name, value);
          });

          response = NextResponse.next({ request });

          cookiesToSet.forEach(({ name, value, options }) => {
            response.cookies.set(name, value, options);
          });
        },
      },
    },
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = "/login";
    loginUrl.search = "";
    return NextResponse.redirect(loginUrl);
  }

  const { data: profile, error } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();

  if (error) {
    console.error("Admin role lookup error:", error);
    const homeUrl = request.nextUrl.clone();
    homeUrl.pathname = "/";
    homeUrl.search = "";
    return NextResponse.redirect(homeUrl);
  }

  const role = profile?.role?.toUpperCase();
  const isAdminUser = role === "STAFF" || role === "ADMIN" || role === "OWNER";

  if (!isAdminUser) {
    const homeUrl = request.nextUrl.clone();
    homeUrl.pathname = "/";
    homeUrl.search = "";
    return NextResponse.redirect(homeUrl);
  }

  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)"],
};
