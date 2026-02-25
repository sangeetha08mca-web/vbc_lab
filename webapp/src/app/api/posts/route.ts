export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { createClient } from "@/lib/supabase/server";
import { slugify } from "@/lib/utils";
import { validatePostSize, sanitizeMarkdown } from "@/lib/markdown";

const createSchema = z.object({
  title: z.string().min(1).max(200),
  excerpt: z.string().max(500).optional(),
  content_markdown: z.string().min(1),
  coverImage: z.string().url().optional().or(z.literal("")),
  is_paid: z.boolean().default(false),
});

async function getAuthor(supabaseUser: any) {
  return prisma.author.findUnique({ where: { email: supabaseUser.email! } });
}

export async function GET(request: NextRequest) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const author = await getAuthor(user);
  if (!author) return NextResponse.json({ error: "Author not found" }, { status: 404 });

  const posts = await prisma.post.findMany({
    where: { author_id: author.id },
    orderBy: { createdAt: "desc" },
    include: { _count: { select: { ratings: true } } },
  });

  return NextResponse.json(posts);
}

export async function POST(request: NextRequest) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const author = await getAuthor(user);
  if (!author) return NextResponse.json({ error: "Author not found" }, { status: 404 });

  const body = await request.json();
  const result = createSchema.safeParse(body);
  if (!result.success) {
    return NextResponse.json({ error: result.error.flatten() }, { status: 400 });
  }

  const { title, excerpt, content_markdown, coverImage, is_paid } = result.data;

  if (!validatePostSize(content_markdown)) {
    return NextResponse.json(
      { error: "Post exceeds the maximum email size (100KB). Please shorten your content." },
      { status: 400 }
    );
  }

  const sanitized = sanitizeMarkdown(content_markdown);
  const slug = slugify(title) + "-" + Date.now().toString(36);

  const post = await prisma.post.create({
    data: {
      title,
      slug,
      excerpt,
      content_markdown: sanitized,
      coverImage: coverImage || null,
      is_paid,
      author_id: author.id,
    },
  });

  return NextResponse.json(post, { status: 201 });
}
