export const dynamic = "force-dynamic";

import { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/prisma";
import Navbar from "@/components/layout/Navbar";
import PostEditor from "@/components/author/PostEditor";

export const metadata: Metadata = { title: "Edit Post" };

interface PageProps {
  params: { id: string };
}

export default async function EditPostPage({ params }: PageProps) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const author = await prisma.author.findUnique({ where: { email: user.email! } });
  if (!author) redirect("/login");

  const post = await prisma.post.findFirst({
    where: { id: params.id, author_id: author.id },
  });
  if (!post) notFound();

  return (
    <>
      <Navbar />
      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-12">
        <h1 className="text-3xl font-bold text-slate-100 mb-8">Edit Post</h1>
        <PostEditor
          initialData={{
            id: post.id,
            title: post.title,
            slug: post.slug,
            excerpt: post.excerpt ?? "",
            content_markdown: post.content_markdown,
            coverImage: post.coverImage ?? "",
            is_paid: post.is_paid,
            status: post.status as "DRAFT" | "PUBLISHED" | "ARCHIVED",
            emailSentAt: post.emailSentAt?.toISOString() ?? null,
          }}
        />
      </main>
    </>
  );
}
