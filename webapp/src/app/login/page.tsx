import { Metadata } from "next";
import { Suspense } from "react";
import LoginForm from "./LoginForm";

export const metadata: Metadata = {
  title: "Author Login",
};

export default function LoginPage() {
  return (
    <div className="min-h-screen flex items-center justify-center px-4 bg-[#0f0f0f]">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-slate-100 mb-2">Author Login</h1>
          <p className="text-slate-400">Sign in with your GitHub or Google account</p>
        </div>
        <Suspense fallback={<div className="bg-slate-900 border border-slate-800 rounded-xl p-8 h-32 animate-pulse" />}>
          <LoginForm />
        </Suspense>
      </div>
    </div>
  );
}
