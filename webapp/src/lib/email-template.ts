export function buildNewsletterEmail({
  postTitle,
  postHtml,
  postUrl,
  unsubscribeUrl,
  fromName,
  coverImageUrl,
}: {
  postTitle: string;
  postHtml: string;
  postUrl: string;
  unsubscribeUrl: string;
  fromName: string;
  coverImageUrl?: string;
}): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>${postTitle}</title>
  <style>
    body { margin: 0; padding: 0; background-color: #0f0f0f; font-family: 'Georgia', serif; color: #e2e8f0; }
    .container { max-width: 640px; margin: 0 auto; background-color: #1a1a2e; border-radius: 12px; overflow: hidden; }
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
    .cta { text-align: center; margin: 40px 0 24px; }
    .cta a { background: #db2777; color: #fff; padding: 14px 32px; border-radius: 8px; text-decoration: none; font-size: 15px; font-weight: 600; display: inline-block; }
    .footer { border-top: 1px solid #2d2d2d; padding: 24px 40px; text-align: center; }
    .footer p { font-size: 13px; color: #64748b; margin: 4px 0; }
    .footer a { color: #f472b6; text-decoration: underline; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>${fromName}</h1>
    </div>
    ${coverImageUrl ? `<img class="hero-image" src="${coverImageUrl}" alt="${postTitle}" />` : ""}
    <div class="body">
      <h2 class="post-title">${postTitle}</h2>
      <div class="content">${postHtml}</div>
      <div class="cta">
        <a href="${postUrl}">Read on the Web →</a>
      </div>
    </div>
    <div class="footer">
      <p>You received this because you subscribed to <strong>${fromName}</strong>.</p>
      <p><a href="${unsubscribeUrl}">Unsubscribe</a></p>
    </div>
  </div>
</body>
</html>`;
}
