export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createBillingPortalSession } from "@/lib/stripe";
import { prisma } from "@/lib/prisma";

const schema = z.object({
  email: z.string().email(),
  authorId: z.string().uuid(),
});

export async function POST(request: NextRequest) {
  const body = await request.json();
  const result = schema.safeParse(body);
  if (!result.success) {
    return NextResponse.json({ error: "Invalid input." }, { status: 400 });
  }

  const { email, authorId } = result.data;

  const subscriber = await prisma.subscriber.findUnique({
    where: { authorId_email: { authorId, email } },
  });

  if (!subscriber?.stripeCustomerId) {
    return NextResponse.json(
      { error: "No active paid subscription found." },
      { status: 404 }
    );
  }

  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
  const session = await createBillingPortalSession(
    subscriber.stripeCustomerId,
    `${appUrl}/`
  );

  return NextResponse.json({ url: session.url });
}
