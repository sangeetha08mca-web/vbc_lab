export const dynamic = "force-dynamic";

import { notFound } from "next/navigation";
import { Metadata } from "next";
import Image from "next/image";
import { getAllPosts, getPostBySlug, markdownToHtml } from "@/lib/markdown";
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

export async function generateStaticParams() {
  const posts = getAllPosts();
  return posts.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const post = getPostBySlug(params.slug);
  if (!post) return { title: "Post Not Found" };
  return {
    title: post.frontmatter.title,
    description: post.frontmatter.excerpt,
    openGraph: {
      images: post.frontmatter.coverImage ? [post.frontmatter.coverImage] : [],
    },
  };
}

async function getPostFromDb(slug: string) {
  try {
    return await prisma.post.findUnique({ where: { slug } });
  } catch {
    return null;
  }
}

async function getFirstAuthor() {
  try {
    return await prisma.author.findFirst();
  } catch {
    return null;
  }
}

export default async function BlogPostPage({ params }: PageProps) {
  const post = getPostBySlug(params.slug);
  if (!post) notFound();

  const htmlContent = await markdownToHtml(post.content);
  const dbPost = await getPostFromDb(params.slug);
  const author = await getFirstAuthor();
  const authorId = author?.id ?? null;

  const isPaidPost = post.frontmatter.isPaid || dbPost?.is_paid;

  let avgRating = null;
  try {
    if (dbPost) {
      avgRating = await prisma.rating.aggregate({
        where: { postId: dbPost.id },
        _avg: { score: true },
        _count: { score: true },
      });
    }
  } catch {
    avgRating = null;
  }

  return (
    <>
      <Navbar />
      <main className="max-w-3xl mx-auto px-4 sm:px-6 py-12">
        <article>
          <header className="mb-8">
            <div className="flex flex-wrap gap-2 mb-4">
              {post.frontmatter.tags?.map((tag) => (
                <span
                  key={tag}
                  className="text-xs font-medium px-2.5 py-1 rounded-full bg-brand-900/60 text-brand-300 border border-brand-800"
                >
                  {tag}
                </span>
              ))}
              {isPaidPost && (
                <span className="flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded-full bg-amber-900/60 text-amber-300 border border-amber-800">
                  <Lock className="w-3 h-3" /> Premium
                </span>
              )}
            </div>
            <h1 className="text-3xl sm:text-4xl font-bold text-slate-100 mb-4 leading-tight">
              {post.frontmatter.title}
            </h1>
            <div className="flex items-center gap-4 text-sm text-slate-400">
              <span className="flex items-center gap-1.5">
                <Calendar className="w-4 h-4" />
                {formatDate(post.frontmatter.publishedAt)}
              </span>
              <span className="flex items-center gap-1.5">
                <Clock className="w-4 h-4" />
                {post.readingTime} min read
              </span>
              {avgRating && avgRating._count.score > 0 && (
                <span className="text-amber-400">
                  ⭐ {avgRating._avg.score?.toFixed(1)} ({avgRating._count.score} ratings)
                </span>
              )}
            </div>
          </header>

          {post.frontmatter.coverImage && (
            <div className="relative w-full h-72 sm:h-96 rounded-xl overflow-hidden mb-8">
              <Image
                src={post.frontmatter.coverImage}
                alt={post.frontmatter.title}
                fill
                className="object-cover"
                priority
              />
            </div>
          )}

          {isPaidPost && authorId && dbPost ? (
            <PaidContentGateWrapper
              authorId={authorId}
              postId={dbPost.id}
              excerpt={post.frontmatter.excerpt}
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

        {dbPost && (
          <div className="mb-8">
            <RatingWidget postId={dbPost.id} />
          </div>
        )}

        {authorId && (
          <NewsletterSignup authorId={authorId} variant="inline" />
        )}
      </main>
    </>
  );
}


