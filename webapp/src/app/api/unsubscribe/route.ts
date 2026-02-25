export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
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

  if (!subscriber) {
    return NextResponse.json({ error: "Subscription not found." }, { status: 404 });
  }

  await prisma.subscriber.update({
    where: { id: subscriber.id },
    data: { status: "UNSUBSCRIBED" },
  });

  return NextResponse.json({ success: true });
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const email = searchParams.get("email");
  const authorId = searchParams.get("authorId");

  const result = schema.safeParse({ email, authorId });
  if (!result.success) {
    return NextResponse.json({ error: "Invalid params." }, { status: 400 });
  }

  const subscriber = await prisma.subscriber.findUnique({
    where: { authorId_email: { authorId: result.data.authorId, email: result.data.email } },
  });

  if (!subscriber) {
    return NextResponse.json({ error: "Not found." }, { status: 404 });
  }

  await prisma.subscriber.update({
    where: { id: subscriber.id },
    data: { status: "UNSUBSCRIBED" },
  });

  return NextResponse.redirect(
    new URL("/unsubscribe?success=true", process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000")
  );
}
