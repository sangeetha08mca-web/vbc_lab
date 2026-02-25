/**
 * Local Testing CLI: Send a draft post as a [TEST] email
 * Usage:   npx ts-node scripts/send-post.ts <slug-or-id> <test-email>
 * Example: npx ts-node scripts/send-post.ts my-first-post me@example.com
 *
 * Reads posts from the database. The [TEST] banner makes it clear it's a preview.
 */

import path from "path";
import * as dotenv from "dotenv";

dotenv.config({ path: path.resolve(__dirname, "../.env.local") });
dotenv.config({ path: path.resolve(__dirname, "../.env") });

import { PrismaClient } from "@prisma/client";
import { Resend } from "resend";
import { unified } from "unified";
import remarkParse from "remark-parse";
import remarkGfm from "remark-gfm";
import remarkRehype from "remark-rehype";
import rehypeSanitize from "rehype-sanitize";
import rehypeHighlight from "rehype-highlight";
import rehypeStringify from "rehype-stringify";

const prisma = new PrismaClient();
const resend = new Resend(process.env.RESEND_API_KEY);

const FROM_EMAIL = process.env.RESEND_FROM_EMAIL ?? process.env.FROM_EMAIL ?? "noreply@yourdomain.com";
const FROM_NAME = process.env.RESEND_FROM_NAME ?? process.env.FROM_NAME ?? "Women's Health Blog";
const APP_URL = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
const MAX_BYTES = 100 * 1024;

async function markdownToHtml(markdown: string): Promise<string> {
  const result = await (unified() as any)
    .use(remarkParse)
    .use(remarkGfm)
    .use(remarkRehype)
    .use(rehypeSanitize)
    .use(rehypeHighlight)
    .use(rehypeStringify)
    .process(markdown);
  return result.toString();
}

function buildTestEmail(title: string, postHtml: string, authorName: string, coverImageUrl?: string): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>[TEST] ${title}</title>
  <style>
    body { margin: 0; padding: 0; background-color: #0f0f0f; font-family: 'Georgia', serif; color: #e2e8f0; }
    .container { max-width: 640px; margin: 0 auto; background-color: #1a1a2e; border-radius: 12px; overflow: hidden; }
    .test-banner { background: #7c2d12; padding: 10px 24px; text-align: center; font-size: 13px; color: #fed7aa; font-weight: 600; letter-spacing: 1px; }
    .header { background: linear-gradient(135deg, #831843, #4a044e); padding: 32px 40px; text-align: center; }
    .header h1 { margin: 0; font-size: 14px; letter-spacing: 3px; text-transform: uppercase; color: #f9a8d4; }
    .hero-image { width: 100%; height: 280px; object-fit: cover; }
    .body { padding: 40px; }
    .post-title { font-size: 28px; font-weight: 700; color: #f8fafc; margin: 0 0 16px; line-height: 1.3; }
    .content { font-size: 16px; line-height: 1.8; color: #cbd5e1; }
    .content h2 { color: #f8fafc; font-size: 22px; margin-top: 32px; }
    .content h3 { color: #e2e8f0; font-size: 18px; margin-top: 24px; }
    .content a { color: #f472b6; text-decoration: underline; }
    .content code { background: #2d2d2d; padding: 2px 6px; border-radius: 4px; font-size: 14px; color: #f472b6; }
    .content blockquote { border-left: 3px solid #db2777; padding-left: 16px; margin: 24px 0; color: #94a3b8; font-style: italic; }
    .footer { border-top: 1px solid #2d2d2d; padding: 24px 40px; text-align: center; }
    .footer p { font-size: 13px; color: #64748b; margin: 4px 0; }
  </style>
</head>
<body>
  <div class="container">
    <div class="test-banner">⚠️ TEST EMAIL — Not sent to subscribers</div>
    <div class="header"><h1>${authorName}</h1></div>
    ${coverImageUrl ? `<img class="hero-image" src="${coverImageUrl}" alt="${title}" />` : ""}
    <div class="body">
      <h2 class="post-title">${title}</h2>
      <div class="content">${postHtml}</div>
    </div>
    <div class="footer">
      <p>This is a preview of your post before publishing.</p>
      <p>Post URL: ${APP_URL}/blog/[slug]</p>
    </div>
  </div>
</body>
</html>`;
}

async function main() {
  const [, , slugOrId, testEmail] = process.argv;

  if (!slugOrId || !testEmail) {
    console.error("Usage:   npx ts-node scripts/send-post.ts <slug-or-id> <test-email>");
    console.error("Example: npx ts-node scripts/send-post.ts my-first-post me@example.com");
    process.exit(1);
  }

  if (!testEmail.includes("@")) {
    console.error("❌ Invalid email address:", testEmail);
    process.exit(1);
  }

  if (!process.env.RESEND_API_KEY) {
    console.error("❌ RESEND_API_KEY is not set in .env.local");
    process.exit(1);
  }

  console.log(`\n📧 Looking up post: "${slugOrId}"...`);

  const post = await prisma.post.findFirst({
    where: { OR: [{ id: slugOrId }, { slug: slugOrId }] },
    include: { author: { select: { name: true, email: true } } },
  });

  if (!post) {
    console.error(`❌ Post not found: "${slugOrId}"\n`);
    const all = await prisma.post.findMany({
      select: { slug: true, title: true, status: true },
      orderBy: { createdAt: "desc" },
      take: 10,
    });
    if (all.length > 0) {
      console.error("Available posts:");
      all.forEach((p) => console.error(`  • ${p.slug} [${p.status}]: ${p.title}`));
    } else {
      console.error("No posts found in the database.");
    }
    process.exit(1);
  }

  console.log(`✅ Found: "${post.title}" by ${post.author.name} [${post.status}]`);

  const bytes = Buffer.byteLength(post.content_markdown, "utf8");
  if (bytes > MAX_BYTES) {
    console.error(`❌ Post is ${Math.round(bytes / 1024)}KB — exceeds 100KB email limit.`);
    process.exit(1);
  }

  console.log(`📬 Sending [TEST] to: ${testEmail}...`);

  const postHtml = await markdownToHtml(post.content_markdown);
  const html = buildTestEmail(post.title, postHtml, post.author.name, post.coverImage ?? undefined);

  const { data, error } = await resend.emails.send({
    from: `${FROM_NAME} <${FROM_EMAIL}>`,
    to: testEmail,
    subject: `[TEST] ${post.title}`,
    html,
  });

  if (error) {
    console.error("❌ Send failed:", error.message);
    process.exit(1);
  }

  console.log(`\n✅ Test email sent!`);
  console.log(`   ID:      ${data?.id}`);
  console.log(`   To:      ${testEmail}`);
  console.log(`   Subject: [TEST] ${post.title}`);
  console.log(`\n💡 Ready to publish? Use the author dashboard at /author/dashboard\n`);

  await prisma.$disconnect();
}

main().catch(async (e) => {
  console.error("❌ Unexpected error:", e.message);
  await prisma.$disconnect();
  process.exit(1);
});
