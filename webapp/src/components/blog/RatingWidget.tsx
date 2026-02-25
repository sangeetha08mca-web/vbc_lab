"use client";

import { useState } from "react";
import { Star } from "lucide-react";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";

interface RatingWidgetProps {
  postId: string;
}

export default function RatingWidget({ postId }: RatingWidgetProps) {
  const [score, setScore] = useState(0);
  const [hover, setHover] = useState(0);
  const [email, setEmail] = useState("");
  const [comment, setComment] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [message, setMessage] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (score === 0) {
      setMessage("Please select a star rating.");
      return;
    }
    setStatus("loading");
    try {
      const res = await fetch("/api/ratings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ postId, email, score, comment }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Failed to submit rating.");
      setStatus("success");
      setMessage("Thanks for your feedback!");
    } catch (err: any) {
      setStatus("error");
      setMessage(err.message);
    }
  }

  if (status === "success") {
    return (
      <div className="rounded-xl bg-slate-900 border border-slate-800 p-6 text-center">
        <p className="text-brand-300 font-semibold text-lg">⭐ {message}</p>
      </div>
    );
  }

  return (
    <div className="rounded-xl bg-slate-900 border border-slate-800 p-6">
      <h3 className="text-slate-100 font-bold text-lg mb-4">Rate this post</h3>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="flex gap-1">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              type="button"
              onClick={() => setScore(star)}
              onMouseEnter={() => setHover(star)}
              onMouseLeave={() => setHover(0)}
              className="focus:outline-none"
            >
              <Star
                className={`w-8 h-8 transition-colors ${
                  star <= (hover || score)
                    ? "fill-amber-400 text-amber-400"
                    : "text-slate-600"
                }`}
              />
            </button>
          ))}
        </div>
        <Input
          id="rating-email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="your@email.com"
          label="Your email"
          required
        />
        <div>
          <label className="block text-sm font-medium text-slate-300 mb-1.5">
            Comment (optional)
          </label>
          <textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            rows={3}
            className="w-full rounded-lg border border-slate-700 bg-slate-800 px-4 py-2.5 text-slate-100 placeholder:text-slate-500 focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500 transition resize-none"
            placeholder="Share your thoughts..."
          />
        </div>
        {message && <p className="text-sm text-red-400">{message}</p>}
        <Button type="submit" loading={status === "loading"}>
          Submit Rating
        </Button>
      </form>
    </div>
  );
}
