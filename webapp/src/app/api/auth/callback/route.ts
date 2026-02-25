import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");

  if (!code) {
    return NextResponse.redirect(`${origin}/login?error=auth_failed&msg=no_code`);
  }

  try {
    const supabase = createClient();
    const { data, error } = await supabase.auth.exchangeCodeForSession(code);

    if (error) {
      console.error("[Auth callback] exchangeCodeForSession error:", error.message);
      return NextResponse.redirect(
        `${origin}/login?error=auth_failed&msg=${encodeURIComponent(error.message)}`
      );
    }

    if (data.user) {
      try {
        const existing = await prisma.author.findUnique({
          where: { email: data.user.email! },
        });
        if (!existing) {
          await prisma.author.create({
            data: {
              email: data.user.email!,
              name:
                data.user.user_metadata?.full_name ??
                data.user.user_metadata?.name ??
                data.user.email!,
              avatarUrl:
                data.user.user_metadata?.avatar_url ??
                data.user.user_metadata?.picture ??
                null,
            },
          });
        }
      } catch (dbError: any) {
        console.error("[Auth callback] DB error (non-fatal):", dbError.message);
      }

      return NextResponse.redirect(`${origin}/author/dashboard`);
    }
  } catch (err: any) {
    console.error("[Auth callback] Unexpected error:", err.message);
    return NextResponse.redirect(
      `${origin}/login?error=auth_failed&msg=${encodeURIComponent(err.message)}`
    );
  }

  return NextResponse.redirect(`${origin}/login?error=auth_failed`);
}
