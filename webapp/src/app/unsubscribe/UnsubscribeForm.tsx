"use client";

import { useState } from "react";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";

interface UnsubscribeFormProps {
  prefillEmail?: string;
  prefillAuthorId?: string;
}

export default function UnsubscribeForm({ prefillEmail, prefillAuthorId }: UnsubscribeFormProps) {
  const [email, setEmail] = useState(prefillEmail ?? "");
  const [authorId, setAuthorId] = useState(prefillAuthorId ?? "");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [message, setMessage] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("loading");
    try {
      const res = await fetch("/api/unsubscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, authorId }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Failed to unsubscribe.");
      setStatus("success");
      setMessage("You have been unsubscribed successfully.");
    } catch (err: any) {
      setStatus("error");
      setMessage(err.message);
    }
  }

  if (status === "success") {
    return (
      <div className="bg-green-900/30 border border-green-700 rounded-xl p-6 text-center">
        <p className="text-green-300 font-semibold">{message}</p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-4">
      <Input
        id="unsub-email"
        type="email"
        label="Email address"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        required
      />
      {!prefillAuthorId && (
        <Input
          id="unsub-author"
          label="Author ID"
          value={authorId}
          onChange={(e) => setAuthorId(e.target.value)}
          placeholder="From your subscription email"
          required
        />
      )}
      {message && <p className="text-sm text-red-400">{message}</p>}
      <Button type="submit" loading={status === "loading"} variant="danger" className="w-full">
        Unsubscribe
      </Button>
    </form>
  );
}
