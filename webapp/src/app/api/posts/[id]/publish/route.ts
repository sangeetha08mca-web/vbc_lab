export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createClient } from "@/lib/supabase/server";
import { checkEmailRateLimit } from "@/lib/rate-limit";
import { markdownToHtml, validatePostSize } from "@/lib/markdown";
import { resend, FROM_EMAIL, FROM_NAME } from "@/lib/resend";
import { buildNewsletterEmail } from "@/lib/email-template";

interface Params {
  params: { id: string };
}

export async function POST(request: NextRequest, { params }: Params) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const author = await prisma.author.findUnique({ where: { email: user.email! } });
  if (!author) return NextResponse.json({ error: "Author not found" }, { status: 404 });

  const post = await prisma.post.findFirst({
    where: { id: params.id, author_id: author.id },
  });
  if (!post) return NextResponse.json({ error: "Post not found" }, { status: 404 });

  if (post.emailSentAt) {
    return NextResponse.json(
      { error: "This post has already been emailed to subscribers." },
      { status: 409 }
    );
  }

  if (!validatePostSize(post.content_markdown)) {
    return NextResponse.json({ error: "Post is too large to email." }, { status: 400 });
  }

  const allowed = await checkEmailRateLimit(author.id);
  if (!allowed) {
    return NextResponse.json(
      { error: "Rate limit exceeded. You can only send one email campaign per day." },
      { status: 429 }
    );
  }

  const subscribers = await prisma.subscriber.findMany({
    where: { authorId: author.id, status: "ACTIVE" },
  });

  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
  const postUrl = `${appUrl}/blog/${post.slug}`;
  const postHtml = await markdownToHtml(post.content_markdown);

  const emailPromises = subscribers.map((sub) => {
    const unsubscribeUrl = `${appUrl}/unsubscribe?email=${encodeURIComponent(sub.email)}&authorId=${author.id}`;
    const html = buildNewsletterEmail({
      postTitle: post.title,
      postHtml,
      postUrl,
      unsubscribeUrl,
      fromName: author.name,
      coverImageUrl: post.coverImage ?? undefined,
    });
    return resend.emails.send({
      from: `${FROM_EMAIL}`,
      to: sub.email,
      subject: post.title,
      html,
    });
  });

  const results = await Promise.allSettled(emailPromises);
  const errors: string[] = [];
  let sentCount = 0;

  results.forEach((result, i) => {
    if (result.status === "fulfilled") {
      if (result.value.error) {
        errors.push(`${subscribers[i].email}: ${result.value.error.message}`);
      } else {
        sentCount++;
      }
    } else {
      errors.push(`${subscribers[i].email}: ${result.reason}`);
    }
  });

  console.log(`[publish] sentTo=${sentCount}, errors=${errors.length}`, errors);

  await prisma.post.update({
    where: { id: post.id },
    data: {
      status: "PUBLISHED",
      emailSentAt: new Date(),
      publishedAt: new Date(),
    },
  });

  return NextResponse.json({
    success: true,
    sentTo: sentCount,
    totalSubscribers: subscribers.length,
    errors: errors.length > 0 ? errors : undefined,
  });
}
