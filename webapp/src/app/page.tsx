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

export default async function HomePage() {
  const posts = await getPublishedPosts();

  return (
    <>
      <Navbar />
      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-12">
        {/* Hero */}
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

        {/* Free Newsletter Signup - always visible */}
        <div className="mb-8">
          <NewsletterSignup variant="banner" />
        </div>

        {/* Premium Subscription - always visible */}
        <div className="mb-12 rounded-xl border border-amber-700/40 bg-amber-950/20 p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-amber-300 mb-1">🔒 Premium Access</h2>
            <p className="text-slate-400 text-sm max-w-md">
              Unlock exclusive in-depth articles, research breakdowns, and expert Q&amp;As.
              Support independent women&apos;s health journalism.
            </p>
          </div>
          <SubscribeButton />
        </div>

        {/* Blog Posts */}
        <section>
          <h2 className="text-2xl font-bold text-slate-100 mb-6">Latest Posts</h2>
          {posts.length === 0 ? (
            <div className="text-center py-20 text-slate-500 border border-slate-800 rounded-xl">
              <p className="text-xl mb-2">No posts yet.</p>
              <p className="text-sm">Sign in as an author to publish your first post.</p>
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
        </section>
      </main>
    </>
  );
}
