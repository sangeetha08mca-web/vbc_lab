import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");

  if (code) {
    const supabase = createClient();
    const { data, error } = await supabase.auth.exchangeCodeForSession(code);

    if (error) {
      console.error("[Auth callback error]", error.message, error);
      return NextResponse.redirect(`${origin}/login?error=auth_failed&msg=${encodeURIComponent(error.message)}`);
    }

    if (!error && data.user) {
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
      return NextResponse.redirect(`${origin}/author/dashboard`);
    }
  }

  return NextResponse.redirect(`${origin}/login?error=auth_failed`);
}
