export const dynamic = "force-dynamic";

import Navbar from "@/components/layout/Navbar";
import PostCard from "@/components/blog/PostCard";
import NewsletterSignup from "@/components/blog/NewsletterSignup";
import SubscribeButton from "@/components/blog/SubscribeButton";
import { prisma } from "@/lib/prisma";

async function getPublishedPosts() {
  try {
    return await prisma.post.findMany({
      where: { status: "PUBLISHED" },
      include: { author: { select: { name: true, avatarUrl: true } } },
      orderBy: { publishedAt: "desc" },
    });
  } catch {
    return [];
  }
}

async function getFirstAuthorId(): Promise<string | null> {
  try {
    const author = await prisma.author.findFirst();
    return author?.id ?? null;
  } catch {
    return null;
  }
}

export default async function HomePage() {
  const [posts, authorId] = await Promise.all([
    getPublishedPosts(),
    getFirstAuthorId(),
  ]);

  return (
    <>
      <Navbar />
      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-12">
        <section className="mb-12 text-center">
          <h1 className="text-4xl sm:text-5xl font-bold text-slate-100 mb-4 leading-tight">
            Women&apos;s{" "}
            <span className="text-brand-400">Health</span> Blog
          </h1>
          <p className="text-slate-400 text-lg max-w-2xl mx-auto">
            Evidence-based insights, stories, and community for every stage of
            your health journey.
          </p>
        </section>

        {authorId && (
          <div className="mb-8">
            <NewsletterSignup authorId={authorId} variant="banner" />
          </div>
        )}

        {authorId && (
          <div className="mb-12 flex justify-center">
            <SubscribeButton authorId={authorId} />
          </div>
        )}

        {posts.length === 0 ? (
          <div className="text-center py-20 text-slate-500">
            <p className="text-xl">No posts yet. Check back soon!</p>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {posts.map((post) => (
              <PostCard
                key={post.slug}
                post={{
                  slug: post.slug,
                  frontmatter: {
                    title: post.title,
                    excerpt: post.excerpt ?? "",
                    publishedAt: post.publishedAt?.toISOString() ?? post.createdAt.toISOString(),
                    coverImage: post.coverImage ?? undefined,
                    isPaid: post.is_paid,
                    author: post.author.name,
                  },
                  content: "",
                  readingTime: Math.ceil(post.content_markdown.split(/\s+/).length / 200),
                }}
              />
            ))}
          </div>
        )}
      </main>
    </>
  );
}
