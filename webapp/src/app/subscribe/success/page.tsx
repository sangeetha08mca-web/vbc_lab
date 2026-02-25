import Link from "next/link";
import { CheckCircle } from "lucide-react";

export default function SubscribeSuccessPage() {
  return (
    <div className="min-h-screen flex items-center justify-center px-4 bg-[#0f0f0f]">
      <div className="max-w-md w-full text-center">
        <CheckCircle className="w-16 h-16 text-green-400 mx-auto mb-4" />
        <h1 className="text-2xl font-bold text-slate-100 mb-2">Subscription Activated!</h1>
        <p className="text-slate-400 mb-6">
          You now have access to premium content. Thank you for supporting this blog.
        </p>
        <Link href="/" className="text-brand-400 hover:text-brand-300 transition font-medium">
          ← Back to Blog
        </Link>
      </div>
    </div>
  );
}
