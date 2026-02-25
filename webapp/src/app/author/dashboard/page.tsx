export const dynamic = "force-dynamic";

import { Metadata } from "next";
import { redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/prisma";
import { formatDate } from "@/lib/utils";
import Navbar from "@/components/layout/Navbar";
import Button from "@/components/ui/Button";
import { PenLine, Users, Eye, Star } from "lucide-react";

export const metadata: Metadata = { title: "Author Dashboard" };

const STATUS_COLORS: Record<string, string> = {
  DRAFT: "bg-slate-700 text-slate-300",
  PUBLISHED: "bg-green-900/60 text-green-300",
  ARCHIVED: "bg-amber-900/60 text-amber-300",
};

export default async function DashboardPage() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const author = await prisma.author.findUnique({ where: { email: user.email! } });
  if (!author) redirect("/login");

  const [posts, subscriberCount] = await Promise.all([
    prisma.post.findMany({
      where: { author_id: author.id },
      orderBy: { createdAt: "desc" },
      include: { _count: { select: { ratings: true } } },
    }),
    prisma.subscriber.count({
      where: { authorId: author.id, status: "ACTIVE" },
    }),
  ]);

  const publishedCount = posts.filter((p) => p.status === "PUBLISHED").length;
  const draftCount = posts.filter((p) => p.status === "DRAFT").length;

  return (
    <>
      <Navbar />
      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-12">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-slate-100">Dashboard</h1>
            <p className="text-slate-400 mt-1">Welcome back, {author.name}</p>
          </div>
          <Link href="/author/new-post">
            <Button size="lg" className="gap-2">
              <PenLine className="w-4 h-4" />
              New Post
            </Button>
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-10">
          {[
            { label: "Subscribers", value: subscriberCount, icon: Users, color: "text-brand-400" },
            { label: "Published", value: publishedCount, icon: Eye, color: "text-green-400" },
            { label: "Drafts", value: draftCount, icon: PenLine, color: "text-amber-400" },
            { label: "Total Posts", value: posts.length, icon: Star, color: "text-blue-400" },
          ].map(({ label, value, icon: Icon, color }) => (
            <div key={label} className="bg-slate-900 border border-slate-800 rounded-xl p-5">
              <Icon className={`w-5 h-5 mb-2 ${color}`} />
              <p className="text-2xl font-bold text-slate-100">{value}</p>
              <p className="text-sm text-slate-500">{label}</p>
            </div>
          ))}
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-800">
            <h2 className="font-semibold text-slate-200">Your Posts</h2>
          </div>
          {posts.length === 0 ? (
            <div className="text-center py-16 text-slate-500">
              <p>No posts yet. Create your first one!</p>
            </div>
          ) : (
            <ul className="divide-y divide-slate-800">
              {posts.map((post) => (
                <li key={post.id} className="px-6 py-4 flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <Link
                      href={`/author/edit/${post.id}`}
                      className="font-medium text-slate-100 hover:text-brand-300 transition truncate block"
                    >
                      {post.title}
                    </Link>
                    <div className="flex items-center gap-3 mt-1">
                      <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${STATUS_COLORS[post.status]}`}>
                        {post.status}
                      </span>
                      <span className="text-xs text-slate-500">{formatDate(post.createdAt)}</span>
                      <span className="text-xs text-slate-500">⭐ {post._count.ratings} ratings</span>
                      {post.emailSentAt && (
                        <span className="text-xs text-green-500">✉ Sent</span>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <Link href={`/author/edit/${post.id}`}>
                      <Button variant="ghost" size="sm">Edit</Button>
                    </Link>
                    {post.status === "PUBLISHED" && (
                      <Link href={`/blog/${post.slug}`} target="_blank">
                        <Button variant="ghost" size="sm">View</Button>
                      </Link>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </main>
    </>
  );
}
