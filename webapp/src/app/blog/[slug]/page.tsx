export const dynamic = "force-dynamic";

import { notFound } from "next/navigation";
import { Metadata } from "next";
import Image from "next/image";
import { markdownToHtml } from "@/lib/markdown";
import { formatDate } from "@/lib/utils";
import NewsletterSignup from "@/components/blog/NewsletterSignup";
import RatingWidget from "@/components/blog/RatingWidget";
import Navbar from "@/components/layout/Navbar";
import PaidContentGateWrapper from "@/components/blog/PaidContentGateWrapper";
import { prisma } from "@/lib/prisma";
import { Clock, Calendar, Lock } from "lucide-react";

interface PageProps {
  params: { slug: string };
}

async function getPost(slug: string) {
  try {
    return await prisma.post.findUnique({
      where: { slug },
      include: { author: true },
    });
  } catch {
    return null;
  }
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const post = await getPost(params.slug);
  if (!post) return { title: "Post Not Found" };
  return {
    title: post.title,
    description: post.excerpt ?? undefined,
    openGraph: {
      images: post.coverImage ? [post.coverImage] : [],
    },
  };
}

export default async function BlogPostPage({ params }: PageProps) {
  const post = await getPost(params.slug);

  if (!post || post.status !== "PUBLISHED") notFound();

  const htmlContent = await markdownToHtml(post.content_markdown);
  const readingTime = Math.ceil(post.content_markdown.split(/\s+/).length / 200);

  let avgRating = null;
  try {
    avgRating = await prisma.rating.aggregate({
      where: { postId: post.id },
      _avg: { score: true },
      _count: { score: true },
    });
  } catch {
    avgRating = null;
  }

  const publishedAt = post.publishedAt?.toISOString() ?? post.createdAt.toISOString();

  return (
    <>
      <Navbar />
      <main className="max-w-3xl mx-auto px-4 sm:px-6 py-12">
        <article>
          <header className="mb-8">
            <div className="flex flex-wrap gap-2 mb-4">
              {post.is_paid && (
                <span className="flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded-full bg-amber-900/60 text-amber-300 border border-amber-800">
                  <Lock className="w-3 h-3" /> Premium
                </span>
              )}
            </div>
            <h1 className="text-3xl sm:text-4xl font-bold text-slate-100 mb-4 leading-tight">
              {post.title}
            </h1>
            <div className="flex items-center gap-4 text-sm text-slate-400">
              {post.author && (
                <span className="text-slate-300 font-medium">{post.author.name}</span>
              )}
              <span className="flex items-center gap-1.5">
                <Calendar className="w-4 h-4" />
                {formatDate(publishedAt)}
              </span>
              <span className="flex items-center gap-1.5">
                <Clock className="w-4 h-4" />
                {readingTime} min read
              </span>
              {avgRating && avgRating._count.score > 0 && (
                <span className="text-amber-400">
                  ⭐ {avgRating._avg.score?.toFixed(1)} ({avgRating._count.score} ratings)
                </span>
              )}
            </div>
          </header>

          {post.coverImage && (
            <div className="relative w-full h-72 sm:h-96 rounded-xl overflow-hidden mb-8">
              <Image
                src={post.coverImage}
                alt={post.title}
                fill
                className="object-cover"
                priority
              />
            </div>
          )}

          {post.is_paid && post.author_id ? (
            <PaidContentGateWrapper
              authorId={post.author_id}
              postId={post.id}
              excerpt={post.excerpt ?? undefined}
              htmlContent={htmlContent}
            />
          ) : (
            <div
              className="prose prose-invert prose-pink max-w-none prose-headings:text-slate-100 prose-a:text-brand-400 prose-code:text-brand-300 prose-blockquote:border-brand-600"
              dangerouslySetInnerHTML={{ __html: htmlContent }}
            />
          )}
        </article>

        <hr className="border-slate-800 my-10" />

        <div className="mb-8">
          <RatingWidget postId={post.id} />
        </div>

        <NewsletterSignup authorId={post.author_id} variant="inline" />
      </main>
    </>
  );
}
