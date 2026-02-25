import Link from "next/link";

async function getUser() {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    return null;
  }
  try {
    const { createClient } = await import("@/lib/supabase/server");
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    return user;
  } catch {
    return null;
  }
}

export default async function Navbar() {
  const user = await getUser();

  return (
    <header className="sticky top-0 z-50 border-b border-slate-800 bg-[#0f0f0f]/90 backdrop-blur-md">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 flex items-center justify-between h-16">
        <Link href="/" className="font-bold text-xl text-brand-400 tracking-tight">
          Women&apos;s Health
        </Link>
        <nav className="flex items-center gap-4">
          <Link
            href="/"
            className="text-sm text-slate-300 hover:text-brand-300 transition"
          >
            Blog
          </Link>
          <Link
            href="/manage"
            className="text-sm text-slate-300 hover:text-brand-300 transition"
          >
            My Subscription
          </Link>
          {user ? (
            <>
              <Link
                href="/author/dashboard"
                className="text-sm text-slate-300 hover:text-brand-300 transition"
              >
                Dashboard
              </Link>
              <form action="/api/auth/signout" method="POST">
                <button className="text-sm text-slate-400 hover:text-red-400 transition">
                  Sign Out
                </button>
              </form>
            </>
          ) : (
            <Link
              href="/login"
              className="text-sm bg-brand-600 text-white px-4 py-1.5 rounded-lg hover:bg-brand-700 transition"
            >
              Author Login
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
