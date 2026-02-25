export const dynamic = "force-dynamic";

import { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import Navbar from "@/components/layout/Navbar";
import ManagePayment from "@/components/blog/ManagePayment";
import UnsubscribeForm from "@/app/unsubscribe/UnsubscribeForm";

export const metadata: Metadata = { title: "Manage Subscription" };

async function getFirstAuthorId(): Promise<string | null> {
  try {
    const author = await prisma.author.findFirst();
    return author?.id ?? null;
  } catch {
    return null;
  }
}

export default async function ManagePage() {
  const authorId = await getFirstAuthorId();

  return (
    <>
      <Navbar />
      <main className="max-w-xl mx-auto px-4 sm:px-6 py-12">
        <h1 className="text-3xl font-bold text-slate-100 mb-2">Manage Subscription</h1>
        <p className="text-slate-400 mb-10">
          Update, cancel, or manage your newsletter and paid subscription below.
        </p>

        {authorId ? (
          <div className="space-y-8">
            <ManagePayment authorId={authorId} />

            <div className="rounded-xl bg-slate-900 border border-slate-800 p-6">
              <h2 className="text-lg font-bold text-slate-100 mb-1">Unsubscribe</h2>
              <p className="text-sm text-slate-400 mb-4">
                Remove yourself from the newsletter entirely.
              </p>
              <UnsubscribeForm />
            </div>
          </div>
        ) : (
          <p className="text-slate-500">No subscriptions found.</p>
        )}
      </main>
    </>
  );
}
