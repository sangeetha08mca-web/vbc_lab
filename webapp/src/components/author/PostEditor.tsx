"use client";

import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import dynamic from "next/dynamic";
import { slugify } from "@/lib/utils";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import { Save, Send, Archive, AlertTriangle } from "lucide-react";

const MDEditor = dynamic(() => import("@uiw/react-md-editor"), { ssr: false });

interface PostData {
  id?: string;
  title: string;
  slug: string;
  excerpt: string;
  content_markdown: string;
  coverImage: string;
  is_paid: boolean;
  status: "DRAFT" | "PUBLISHED" | "ARCHIVED";
  emailSentAt?: string | null;
}

interface PostEditorProps {
  initialData?: PostData;
}

export default function PostEditor({ initialData }: PostEditorProps) {
  const router = useRouter();
  const isEditing = !!initialData?.id;

  const [form, setForm] = useState<PostData>(
    initialData ?? {
      title: "",
      slug: "",
      excerpt: "",
      content_markdown: "# Start writing...\n\n",
      coverImage: "",
      is_paid: false,
      status: "DRAFT",
    }
  );

  const [saving, setSaving] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  function updateField<K extends keyof PostData>(key: K, value: PostData[K]) {
    setForm((prev) => {
      const next = { ...prev, [key]: value };
      if (key === "title" && !isEditing) {
        next.slug = slugify(value as string);
      }
      return next;
    });
  }

  async function handleSave(status: "DRAFT" | "ARCHIVED" = "DRAFT") {
    setError("");
    setSaving(true);
    try {
      const payload = { ...form, status };
      const url = isEditing ? `/api/posts/${initialData!.id}` : "/api/posts";
      const method = isEditing ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Save failed.");

      setSuccessMsg("Post saved successfully!");
      if (!isEditing) {
        router.push(`/author/edit/${data.id}`);
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handlePublish() {
    if (!initialData?.id) {
      setError("Please save the post first before publishing.");
      return;
    }
    if (initialData.emailSentAt) {
      setError("This post was already sent to subscribers.");
      return;
    }
    if (!confirm(`Publish "${form.title}" and email all subscribers? This cannot be undone.`)) {
      return;
    }
    setError("");
    setPublishing(true);
    try {
      await fetch(`/api/posts/${initialData.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, status: "PUBLISHED" }),
      });

      const res = await fetch(`/api/posts/${initialData.id}/publish`, {
        method: "POST",
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Publish failed.");

      setSuccessMsg(`Published! Email sent to ${data.sentTo} subscribers.`);
      router.refresh();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setPublishing(false);
    }
  }

  const MAX_BYTES = 100 * 1024;
  const contentBytes = Buffer.byteLength(form.content_markdown, "utf8");
  const sizePercent = Math.min((contentBytes / MAX_BYTES) * 100, 100);
  const sizeColor =
    sizePercent > 90 ? "bg-red-500" : sizePercent > 70 ? "bg-amber-500" : "bg-brand-500";

  return (
    <div className="space-y-6">
      {error && (
        <div className="flex items-center gap-2 bg-red-900/30 border border-red-700 rounded-lg px-4 py-3 text-red-300">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <p className="text-sm">{error}</p>
        </div>
      )}
      {successMsg && (
        <div className="bg-green-900/30 border border-green-700 rounded-lg px-4 py-3 text-green-300 text-sm">
          {successMsg}
        </div>
      )}

      <div className="grid sm:grid-cols-2 gap-4">
        <Input
          id="title"
          label="Title"
          value={form.title}
          onChange={(e) => updateField("title", e.target.value)}
          placeholder="Your post title..."
          required
        />
        <Input
          id="slug"
          label="Slug"
          value={form.slug}
          onChange={(e) => updateField("slug", e.target.value)}
          placeholder="url-friendly-slug"
        />
      </div>

      <Input
        id="excerpt"
        label="Excerpt"
        value={form.excerpt}
        onChange={(e) => updateField("excerpt", e.target.value)}
        placeholder="Brief summary shown in listings..."
      />

      <Input
        id="coverImage"
        label="Cover Image URL (optional)"
        value={form.coverImage}
        onChange={(e) => updateField("coverImage", e.target.value)}
        placeholder="https://..."
        type="text"
      />

      <div>
        <label className="block text-sm font-medium text-slate-300 mb-2">Content</label>
        <div data-color-mode="dark">
          <MDEditor
            value={form.content_markdown}
            onChange={(val) => updateField("content_markdown", val ?? "")}
            height={500}
            preview="live"
          />
        </div>
        <div className="mt-2">
          <div className="flex justify-between text-xs text-slate-500 mb-1">
            <span>Email size limit</span>
            <span>{Math.round(contentBytes / 1024)}KB / 100KB</span>
          </div>
          <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all ${sizeColor}`}
              style={{ width: `${sizePercent}%` }}
            />
          </div>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={form.is_paid}
            onChange={(e) => updateField("is_paid", e.target.checked)}
            className="w-4 h-4 rounded border-slate-600 bg-slate-800 text-brand-600 focus:ring-brand-500"
          />
          <span className="text-sm text-slate-300">Premium / Paid post</span>
        </label>
      </div>

      <div className="flex flex-wrap gap-3 pt-2">
        <Button onClick={() => handleSave("DRAFT")} loading={saving} variant="secondary" className="gap-2">
          <Save className="w-4 h-4" />
          Save Draft
        </Button>
        <Button
          onClick={handlePublish}
          loading={publishing}
          className="gap-2"
          disabled={!!initialData?.emailSentAt}
          title={initialData?.emailSentAt ? "Already published and sent" : "Publish and email subscribers"}
        >
          <Send className="w-4 h-4" />
          {initialData?.emailSentAt ? "Already Sent" : "Publish & Send"}
        </Button>
        {isEditing && (
          <Button
            onClick={() => handleSave("ARCHIVED")}
            loading={saving}
            variant="ghost"
            className="gap-2 text-slate-400"
          >
            <Archive className="w-4 h-4" />
            Archive
          </Button>
        )}
      </div>
    </div>
  );
}
