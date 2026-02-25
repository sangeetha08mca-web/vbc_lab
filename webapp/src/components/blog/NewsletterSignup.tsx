"use client";

import { useState } from "react";
import { z } from "zod";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import { Mail } from "lucide-react";

const emailSchema = z.string().email("Please enter a valid email address.");

interface NewsletterSignupProps {
  authorId?: string;
  variant?: "banner" | "inline";
}

export default function NewsletterSignup({
  authorId,
  variant = "banner",
}: NewsletterSignupProps) {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [message, setMessage] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const result = emailSchema.safeParse(email);
    if (!result.success) {
      setMessage(result.error.errors[0].message);
      return;
    }
    setStatus("loading");
    try {
      const res = await fetch("/api/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, authorId }),
      });
      const text = await res.text();
      const data = text ? JSON.parse(text) : {};
      if (!res.ok) throw new Error(data.error ?? `Server error (${res.status}). Please try again.`);
      setStatus("success");
      setMessage("You're subscribed! Check your inbox.");
      setEmail("");
    } catch (err: any) {
      setStatus("error");
      setMessage(err.message);
    }
  }

  if (status === "success") {
    return (
      <div className="rounded-xl bg-brand-900/30 border border-brand-700 p-6 text-center">
        <p className="text-brand-300 font-semibold">🎉 {message}</p>
      </div>
    );
  }

  const isBanner = variant === "banner";

  return (
    <div
      className={
        isBanner
          ? "rounded-xl gradient-brand p-8 text-center"
          : "rounded-xl bg-slate-900 border border-slate-800 p-6"
      }
    >
      <div className="flex justify-center mb-3">
        <Mail className={`w-8 h-8 ${isBanner ? "text-white/80" : "text-brand-400"}`} />
      </div>
      <h3 className={`font-bold mb-1 ${isBanner ? "text-white text-2xl" : "text-slate-100 text-lg"}`}>
        Stay in the loop
      </h3>
      <p className={`mb-5 text-sm ${isBanner ? "text-pink-100" : "text-slate-400"}`}>
        Get the latest posts delivered to your inbox.
      </p>
      <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          required
          className="flex-1 rounded-lg border border-slate-700 bg-black/20 px-4 py-2.5 text-slate-100 placeholder:text-slate-400 focus:border-brand-400 focus:outline-none"
        />
        <Button type="submit" loading={status === "loading"} size="md">
          Subscribe
        </Button>
      </form>
      {message && status === "error" && (
        <p className="mt-3 text-sm text-red-400">{message}</p>
      )}
    </div>
  );
}
