export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createCheckoutSession } from "@/lib/stripe";
import { prisma } from "@/lib/prisma";

const schema = z.object({
  email: z.string().email(),
  authorId: z.string().uuid().optional(),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const result = schema.safeParse(body);
    if (!result.success) {
      return NextResponse.json({ error: "Invalid input." }, { status: 400 });
    }

    const { email } = result.data;
    let { authorId } = result.data;

    if (!process.env.STRIPE_PRICE_ID || process.env.STRIPE_PRICE_ID === "price_your_price_id") {
      return NextResponse.json(
        { error: "Stripe is not configured yet. Please set STRIPE_PRICE_ID in your environment." },
        { status: 503 }
      );
    }

    // Auto-resolve authorId if not provided
    if (!authorId) {
      const firstAuthor = await prisma.author.findFirst();
      if (!firstAuthor) {
        return NextResponse.json({ error: "No authors found. Please sign in as an author first." }, { status: 404 });
      }
      authorId = firstAuthor.id;
    }

    const author = await prisma.author.findUnique({ where: { id: authorId } });
    if (!author) return NextResponse.json({ error: "Author not found." }, { status: 404 });

    const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? `${request.nextUrl.protocol}//${request.nextUrl.host}`;

    const session = await createCheckoutSession(
      email,
      authorId,
      `${appUrl}/subscribe/success`,
      `${appUrl}/subscribe/cancel`
    );
    return NextResponse.json({ url: session.url });
  } catch (err: any) {
    console.error("[Stripe checkout error]", err.message);
    return NextResponse.json(
      { error: err.message ?? "An unexpected error occurred." },
      { status: 500 }
    );
  }
}
