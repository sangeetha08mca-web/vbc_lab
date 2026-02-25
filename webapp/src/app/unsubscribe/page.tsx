import { Metadata } from "next";
import UnsubscribeForm from "./UnsubscribeForm";

export const metadata: Metadata = { title: "Unsubscribe" };

interface PageProps {
  searchParams: { email?: string; authorId?: string; success?: string };
}

export default function UnsubscribePage({ searchParams }: PageProps) {
  const { email, authorId, success } = searchParams;

  if (success === "true") {
    return (
      <div className="min-h-screen flex items-center justify-center px-4 bg-[#0f0f0f]">
        <div className="max-w-md w-full text-center">
          <h1 className="text-2xl font-bold text-slate-100 mb-2">Unsubscribed</h1>
          <p className="text-slate-400">You have been successfully unsubscribed.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4 bg-[#0f0f0f]">
      <div className="max-w-md w-full">
        <h1 className="text-2xl font-bold text-slate-100 mb-2 text-center">Unsubscribe</h1>
        <p className="text-slate-400 text-center mb-8">
          We&apos;re sorry to see you go. Enter your details below to unsubscribe.
        </p>
        <UnsubscribeForm prefillEmail={email} prefillAuthorId={authorId} />
      </div>
    </div>
  );
}
