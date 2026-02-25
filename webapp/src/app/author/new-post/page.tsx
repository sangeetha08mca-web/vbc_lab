import { Metadata } from "next";
import Navbar from "@/components/layout/Navbar";
import PostEditor from "@/components/author/PostEditor";

export const metadata: Metadata = { title: "New Post" };

export default function NewPostPage() {
  return (
    <>
      <Navbar />
      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-12">
        <h1 className="text-3xl font-bold text-slate-100 mb-8">Create New Post</h1>
        <PostEditor />
      </main>
    </>
  );
}
