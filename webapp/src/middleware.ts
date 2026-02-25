import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";

export async function middleware(request: NextRequest) {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseKey) {
    const isAuthorRoute = request.nextUrl.pathname.startsWith("/author");
    if (isAuthorRoute) {
      return NextResponse.redirect(new URL("/login", request.url));
    }
    return NextResponse.next();
  }

  let supabaseResponse = NextResponse.next({ request });

  const supabase = createServerClient(
    supabaseUrl!,
    supabaseKey!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          );
          supabaseResponse = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const isAuthorRoute = request.nextUrl.pathname.startsWith("/author");
  const isLoginPage = request.nextUrl.pathname === "/login";

  if (isAuthorRoute && !user) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  if (isLoginPage && user) {
    return NextResponse.redirect(new URL("/author/dashboard", request.url));
  }

  return supabaseResponse;
}

export const config = {
  matcher: ["/author/:path*", "/login"],
};
