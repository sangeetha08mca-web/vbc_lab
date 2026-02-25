export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const schema = z.object({
  postId: z.string().uuid(),
  email: z.string().email(),
  score: z.number().int().min(1).max(5),
  comment: z.string().max(500).optional(),
});

export async function POST(request: NextRequest) {
  const body = await request.json();
  const result = schema.safeParse(body);
  if (!result.success) {
    return NextResponse.json({ error: "Invalid input." }, { status: 400 });
  }

  const { postId, email, score, comment } = result.data;

  const post = await prisma.post.findUnique({ where: { id: postId } });
  if (!post) {
    return NextResponse.json({ error: "Post not found." }, { status: 404 });
  }

  await prisma.rating.upsert({
    where: { postId_email: { postId, email } },
    update: { score, comment },
    create: { postId, email, score, comment },
  });

  return NextResponse.json({ success: true });
}
