"use client";

import { useState } from "react";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import { CreditCard } from "lucide-react";

interface ManagePaymentProps {
  authorId: string;
}

export default function ManagePayment({ authorId }: ManagePaymentProps) {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleManage() {
    if (!email) return;
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/stripe/portal", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, authorId }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Failed to open billing portal.");
      window.location.href = data.url;
    } catch (err: any) {
      setError(err.message);
      setLoading(false);
    }
  }

  return (
    <div className="rounded-xl bg-slate-900 border border-slate-800 p-6">
      <div className="flex items-center gap-2 mb-4">
        <CreditCard className="w-5 h-5 text-brand-400" />
        <h3 className="font-bold text-slate-100">Manage Subscription</h3>
      </div>
      <p className="text-sm text-slate-400 mb-4">
        Access the billing portal to manage or cancel your paid subscription.
      </p>
      <div className="flex flex-col sm:flex-row gap-3">
        <Input
          id="manage-email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="your@email.com"
          label="Your subscribed email"
        />
        <div className="flex items-end">
          <Button onClick={handleManage} loading={loading} size="md">
            Open Portal
          </Button>
        </div>
      </div>
      {error && <p className="mt-3 text-sm text-red-400">{error}</p>}
    </div>
  );
}
