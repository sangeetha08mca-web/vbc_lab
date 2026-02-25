import Link from "next/link";
import Image from "next/image";
import { BlogPost } from "@/types";
import { formatDate } from "@/lib/utils";
import { Clock, Lock } from "lucide-react";

interface PostCardProps {
  post: BlogPost;
}

export default function PostCard({ post }: PostCardProps) {
  const { slug, frontmatter, readingTime } = post;

  return (
    <Link href={`/blog/${slug}`} className="group block">
      <article className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden hover:border-brand-700 transition-all hover:shadow-lg hover:shadow-brand-900/20">
        {frontmatter.coverImage && (
          <div className="relative h-48 overflow-hidden">
            <Image
              src={frontmatter.coverImage}
              alt={frontmatter.title}
              fill
              className="object-cover group-hover:scale-105 transition-transform duration-500"
            />
          </div>
        )}
        <div className="p-6">
          <div className="flex items-center gap-2 mb-3">
            {frontmatter.tags?.map((tag) => (
              <span
                key={tag}
                className="text-xs font-medium px-2 py-0.5 rounded-full bg-brand-900/60 text-brand-300 border border-brand-800"
              >
                {tag}
              </span>
            ))}
            {frontmatter.isPaid && (
              <span className="ml-auto flex items-center gap-1 text-xs font-medium text-amber-400">
                <Lock className="w-3 h-3" /> Premium
              </span>
            )}
          </div>
          <h2 className="text-xl font-bold text-slate-100 mb-2 group-hover:text-brand-300 transition-colors line-clamp-2">
            {frontmatter.title}
          </h2>
          {frontmatter.excerpt && (
            <p className="text-slate-400 text-sm mb-4 line-clamp-3">
              {frontmatter.excerpt}
            </p>
          )}
          <div className="flex items-center justify-between text-xs text-slate-500">
            <time dateTime={frontmatter.publishedAt}>
              {formatDate(frontmatter.publishedAt)}
            </time>
            <span className="flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" />
              {readingTime} min read
            </span>
          </div>
        </div>
      </article>
    </Link>
  );
}
