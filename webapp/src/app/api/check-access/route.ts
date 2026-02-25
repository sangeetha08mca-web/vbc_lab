export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const schema = z.object({
  email: z.string().email(),
  authorId: z.string().uuid(),
});

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const result = schema.safeParse({
    email: searchParams.get("email"),
    authorId: searchParams.get("authorId"),
  });

  if (!result.success) {
    return NextResponse.json({ hasAccess: false, error: "Invalid params." }, { status: 400 });
  }

  const { email, authorId } = result.data;

  try {
    const subscriber = await prisma.subscriber.findUnique({
      where: { authorId_email: { authorId, email } },
    });

    const hasAccess =
      subscriber?.status === "ACTIVE" &&
      subscriber?.stripeSubscriptionId != null &&
      (subscriber.stripeCurrentPeriodEnd == null ||
        subscriber.stripeCurrentPeriodEnd > new Date());

    return NextResponse.json({ hasAccess });
  } catch {
    return NextResponse.json({ hasAccess: false });
  }
}
