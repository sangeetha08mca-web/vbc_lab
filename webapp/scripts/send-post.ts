import path from "path";
import fs from "fs";
import dotenv from "dotenv";

dotenv.config({ path: path.resolve(__dirname, "../.env.local") });
dotenv.config({ path: path.resolve(__dirname, "../.env") });

import { PrismaClient } from "@prisma/client";
import { Resend } from "resend";
import matter from "gray-matter";

const prisma = new PrismaClient();
const resend = new Resend(process.env.RESEND_API_KEY);

const TEST_EMAIL = process.env.TEST_EMAIL;
const FROM_EMAIL = process.env.FROM_EMAIL ?? "blog@example.com";
const FROM_NAME = process.env.FROM_NAME ?? "The Blog";
const APP_URL = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

async function main() {
  const slugArg = process.argv[2];
  if (!slugArg) {
    console.error("Usage: npm run send-post <slug>");
    process.exit(1);
  }

  if (!TEST_EMAIL) {
    console.error("TEST_EMAIL is not set in .env");
    process.exit(1);
  }

  const postsDir = path.resolve(__dirname, "../content/posts");
  const filePath = path.join(postsDir, `${slugArg}.md`);

  if (!fs.existsSync(filePath)) {
    console.error(`Post not found: ${filePath}`);
    process.exit(1);
  }

  const raw = fs.readFileSync(filePath, "utf8");
  const { data: frontmatter, content } = matter(raw);

  const MAX_BYTES = 100 * 1024;
  const bytes = Buffer.byteLength(content, "utf8");
  if (bytes > MAX_BYTES) {
    console.error(`Post content is ${Math.round(bytes / 1024)}KB, exceeds 100KB limit.`);
    process.exit(1);
  }

  const scriptRemark = await import("remark");
  const scriptRemarkHtml = await import("remark-html");
  const { unified } = await import("unified");
  const remarkGfm = await import("remark-gfm");

  const htmlResult = await unified()
    .use(scriptRemark.remark)
    .use(remarkGfm.default)
    .use(scriptRemarkHtml.default)
    .process(content);

  const postHtml = htmlResult.toString();
  const postUrl = `${APP_URL}/blog/${slugArg}`;
  const unsubscribeUrl = `${APP_URL}/unsubscribe`;

  const html = `<!DOCTYPE html>
<html>
<head><style>
body { font-family: Georgia, serif; background: #0f0f0f; color: #e2e8f0; margin: 0; }
.container { max-width: 640px; margin: 0 auto; padding: 40px 24px; }
.badge { background: #1e1e2e; color: #f9a8d4; padding: 4px 12px; border-radius: 20px; font-size: 12px; display: inline-block; margin-bottom: 16px; }
h1 { color: #f8fafc; font-size: 28px; }
.content { line-height: 1.8; }
.footer { margin-top: 40px; padding-top: 20px; border-top: 1px solid #2d2d2d; font-size: 12px; color: #64748b; }
a { color: #f472b6; }
</style></head>
<body>
<div class="container">
  <div class="badge">[TEST] ${FROM_NAME}</div>
  <h1>${frontmatter.title ?? slugArg}</h1>
  <div class="content">${postHtml}</div>
  <div class="cta" style="margin:32px 0;text-align:center;">
    <a href="${postUrl}" style="background:#db2777;color:#fff;padding:12px 28px;border-radius:8px;text-decoration:none;font-size:14px;">Read on the Web →</a>
  </div>
  <div class="footer">
    <p>This is a <strong>[TEST]</strong> email sent from the local CLI.</p>
    <p><a href="${unsubscribeUrl}">Unsubscribe</a></p>
  </div>
</div>
</body>
</html>`;

  console.log(`📧 Sending test email to ${TEST_EMAIL}...`);
  const result = await resend.emails.send({
    from: `[TEST] ${FROM_NAME} <${FROM_EMAIL}>`,
    to: TEST_EMAIL,
    subject: `[TEST] ${frontmatter.title ?? slugArg}`,
    html,
  });

  if (result.error) {
    console.error("Failed to send:", result.error);
    process.exit(1);
  }

  console.log(`✅ Test email sent! ID: ${result.data?.id}`);
  await prisma.$disconnect();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
