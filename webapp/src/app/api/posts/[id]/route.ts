export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { createClient } from "@/lib/supabase/server";
import { validatePostSize, sanitizeMarkdown } from "@/lib/markdown";

const updateSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  excerpt: z.string().max(500).optional(),
  content_markdown: z.string().min(1).optional(),
  coverImage: z.string().url().optional().or(z.literal("")),
  is_paid: z.boolean().optional(),
  status: z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]).optional(),
});

interface Params {
  params: { id: string };
}

async function getAuthorPost(userId: string, postId: string) {
  const author = await prisma.author.findFirst({ where: { email: userId } });
  if (!author) return null;
  return prisma.post.findFirst({ where: { id: postId, author_id: author.id } });
}

export async function PATCH(request: NextRequest, { params }: Params) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const post = await getAuthorPost(user.email!, params.id);
  if (!post) return NextResponse.json({ error: "Post not found" }, { status: 404 });

  const body = await request.json();
  const result = updateSchema.safeParse(body);
  if (!result.success) {
    return NextResponse.json({ error: result.error.flatten() }, { status: 400 });
  }

  const data = result.data;

  if (data.content_markdown) {
    if (!validatePostSize(data.content_markdown)) {
      return NextResponse.json({ error: "Post content too large." }, { status: 400 });
    }
    data.content_markdown = sanitizeMarkdown(data.content_markdown);
  }

  const updated = await prisma.post.update({
    where: { id: params.id },
    data,
  });

  return NextResponse.json(updated);
}

export async function DELETE(request: NextRequest, { params }: Params) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const post = await getAuthorPost(user.email!, params.id);
  if (!post) return NextResponse.json({ error: "Post not found" }, { status: 404 });

  await prisma.post.delete({ where: { id: params.id } });

  return NextResponse.json({ success: true });
}
