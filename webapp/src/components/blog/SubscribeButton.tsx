"use client";

import { useState } from "react";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import { Sparkles, X } from "lucide-react";

interface SubscribeButtonProps {
  authorId?: string;
  className?: string;
}

export default function SubscribeButton({ authorId, className }: SubscribeButtonProps) {
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubscribe() {
    if (!email) {
      setError("Please enter your email.");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/stripe/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, authorId }),
      });
      const text = await res.text();
      const data = text ? JSON.parse(text) : {};
      if (!res.ok) throw new Error(data.error ?? `Server error (${res.status}). Please try again.`);
      window.location.href = data.url;
    } catch (err: any) {
      setError(err.message);
      setLoading(false);
    }
  }

  if (!open) {
    return (
      <Button
        onClick={() => setOpen(true)}
        className={`gap-2 ${className ?? ""}`}
        size="lg"
      >
        <Sparkles className="w-4 h-4" />
        Get Premium Access
      </Button>
    );
  }

  return (
    <div className="rounded-xl border border-brand-700 bg-slate-900 p-5 w-full max-w-sm">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-bold text-slate-100 flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-brand-400" />
          Subscribe for Premium
        </h3>
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="text-slate-500 hover:text-slate-300 transition"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
      <p className="text-sm text-slate-400 mb-4">
        Get full access to all premium posts and future content.
      </p>
      <div className="space-y-3">
        <Input
          id="subscribe-email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          label="Your email"
          onKeyDown={(e) => e.key === "Enter" && handleSubscribe()}
        />
        {error && <p className="text-xs text-red-400">{error}</p>}
        <Button onClick={handleSubscribe} loading={loading} className="w-full gap-2">
          <Sparkles className="w-4 h-4" />
          Continue to Payment
        </Button>
      </div>
    </div>
  );
}
