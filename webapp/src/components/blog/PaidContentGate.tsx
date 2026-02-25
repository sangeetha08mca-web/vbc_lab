"use client";

import { useState } from "react";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import { Lock, Sparkles } from "lucide-react";

interface PaidContentGateProps {
  authorId: string;
  postId: string;
  excerpt?: string;
  onAccessGranted: () => void;
}

export default function PaidContentGate({
  authorId,
  postId,
  excerpt,
  onAccessGranted,
}: PaidContentGateProps) {
  const [email, setEmail] = useState("");
  const [checking, setChecking] = useState(false);
  const [subscribing, setSubscribing] = useState(false);
  const [error, setError] = useState("");

  async function checkAccess() {
    if (!email) return;
    setChecking(true);
    setError("");
    try {
      const res = await fetch(
        `/api/check-access?email=${encodeURIComponent(email)}&authorId=${authorId}`
      );
      const data = await res.json();
      if (data.hasAccess) {
        onAccessGranted();
      } else {
        setError("No active paid subscription found for this email. Subscribe below to access.");
      }
    } catch {
      setError("Failed to check access. Please try again.");
    } finally {
      setChecking(false);
    }
  }

  async function handleSubscribe() {
    if (!email) {
      setError("Please enter your email first.");
      return;
    }
    setSubscribing(true);
    setError("");
    try {
      const res = await fetch("/api/stripe/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, authorId }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Failed to start checkout.");
      window.location.href = data.url;
    } catch (err: any) {
      setError(err.message);
      setSubscribing(false);
    }
  }

  return (
    <div className="relative">
      {excerpt && (
        <div className="text-slate-300 leading-relaxed mb-6 line-clamp-4 text-lg">
          {excerpt}
          <span className="text-slate-500">…</span>
        </div>
      )}

      <div className="relative overflow-hidden rounded-xl border border-brand-800 bg-gradient-to-b from-slate-900 to-[#1a0a1e]">
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-slate-900/80 to-slate-900 pointer-events-none" />
        <div className="relative z-10 px-8 py-10 text-center">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-full gradient-brand mb-4">
            <Lock className="w-6 h-6 text-white" />
          </div>
          <h3 className="text-xl font-bold text-slate-100 mb-2">
            This is premium content
          </h3>
          <p className="text-slate-400 mb-6 max-w-sm mx-auto">
            Subscribe for full access to this post and all future premium content.
          </p>

          <div className="max-w-sm mx-auto space-y-3">
            <Input
              id="gate-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="your@email.com"
              label="Enter your email"
            />
            {error && <p className="text-sm text-red-400 text-left">{error}</p>}
            <div className="flex gap-2">
              <Button
                onClick={checkAccess}
                loading={checking}
                variant="secondary"
                size="md"
                className="flex-1"
              >
                I already subscribed
              </Button>
              <Button
                onClick={handleSubscribe}
                loading={subscribing}
                size="md"
                className="flex-1 gap-1"
              >
                <Sparkles className="w-4 h-4" />
                Subscribe
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
