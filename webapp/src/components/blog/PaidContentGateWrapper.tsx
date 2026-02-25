"use client";

import { useState } from "react";
import PaidContentGate from "./PaidContentGate";

interface Props {
  authorId: string;
  postId: string;
  excerpt?: string;
  htmlContent: string;
}

export default function PaidContentGateWrapper({ authorId, postId, excerpt, htmlContent }: Props) {
  const [accessGranted, setAccessGranted] = useState(false);

  if (accessGranted) {
    return (
      <div
        className="prose prose-invert prose-pink max-w-none prose-headings:text-slate-100 prose-a:text-brand-400 prose-code:text-brand-300 prose-blockquote:border-brand-600"
        dangerouslySetInnerHTML={{ __html: htmlContent }}
      />
    );
  }

  return (
    <PaidContentGate
      authorId={authorId}
      postId={postId}
      excerpt={excerpt}
      onAccessGranted={() => setAccessGranted(true)}
    />
  );
}
