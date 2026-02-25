export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { resend, FROM_EMAIL, FROM_NAME } from "@/lib/resend";
import { checkSubscribeRateLimit, getClientIp } from "@/lib/rate-limit";

const schema = z.object({
  email: z.string().email(),
  authorId: z.string().uuid().optional(),
});

export async function POST(request: NextRequest) {
  try {
    const ip = getClientIp(request);
    const allowed = await checkSubscribeRateLimit(ip);
    if (!allowed) {
      return NextResponse.json(
        { error: "Too many requests. Please try again later." },
        { status: 429 }
      );
    }

    const body = await request.json();
    const result = schema.safeParse(body);
    if (!result.success) {
      return NextResponse.json({ error: "Invalid input." }, { status: 400 });
    }

    const { email } = result.data;
    let { authorId } = result.data;

    // Auto-resolve authorId if not provided
    if (!authorId) {
      const firstAuthor = await prisma.author.findFirst();
      if (!firstAuthor) {
        return NextResponse.json({ error: "No authors found." }, { status: 404 });
      }
      authorId = firstAuthor.id;
    }

    const author = await prisma.author.findUnique({ where: { id: authorId } });
    if (!author) {
      return NextResponse.json({ error: "Author not found." }, { status: 404 });
    }

    const existing = await prisma.subscriber.findUnique({
      where: { authorId_email: { authorId, email } },
    });

    if (existing) {
      if (existing.status === "ACTIVE") {
        return NextResponse.json({ error: "You are already subscribed." }, { status: 409 });
      }
      await prisma.subscriber.update({
        where: { id: existing.id },
        data: { status: "ACTIVE" },
      });
    } else {
      await prisma.subscriber.create({ data: { authorId, email } });
    }

    const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? `${request.nextUrl.protocol}//${request.nextUrl.host}`;
    const unsubscribeUrl = `${appUrl}/unsubscribe?email=${encodeURIComponent(email)}&authorId=${authorId}`;

    await resend.emails.send({
      from: `${FROM_NAME} <${FROM_EMAIL}>`,
      to: email,
      subject: `Welcome to ${author.name}'s blog!`,
      html: `<p>You're now subscribed to <strong>${author.name}</strong>'s newsletter. <a href="${unsubscribeUrl}">Unsubscribe</a></p>`,
    });

    return NextResponse.json({ success: true });
  } catch (err: any) {
    console.error("[Subscribe error]", err.message);
    return NextResponse.json(
      { error: err.message ?? "An unexpected error occurred." },
      { status: 500 }
    );
  }
}
