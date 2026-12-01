import Link from "next/link";
import { forgotPasswordAction } from "@/app/auth/actions";

type PageProps = {
  searchParams: Promise<{
    error?: string;
    success?: string;
  }>;
};

export default async function ForgotPasswordPage({
  searchParams,
}: PageProps) {
  const params = await searchParams;

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#FAF8F5] px-4 py-10">
      <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">

        <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-100 text-violet-700">
          <span className="text-xl">🔐</span>
        </div>

        <h1 className="text-2xl font-bold text-foreground">
          Forgot your password?
        </h1>

        <p className="mt-2 text-sm leading-6 text-slate-500">
          Enter the email address you used to create your
          account. We&apos;ll  send you a link to reset your password.
        </p>

        {params.error && (
          <div className="mt-5 rounded-xl bg-red-50 p-3 text-sm text-red-700">
            {params.error}
          </div>
        )}

        {params.success && (
          <div className="mt-5 rounded-xl bg-green-50 p-3 text-sm leading-6 text-green-700">
            {params.success}
          </div>
        )}

        <form
          action={forgotPasswordAction}
          className="mt-6 space-y-4"
        >
          <div>
            <label
              htmlFor="email"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              Email address
            </label>

            <input
              id="email"
              name="email"
              type="email"
              placeholder="you@example.com"
              autoComplete="email"
              required
              className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-violet-500 focus:ring-2 focus:ring-violet-100"
            />
          </div>

          <button
            type="submit"
            className="w-full rounded-xl bg-[#762B3D] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#622132]"
          >
            Send recovery link
          </button>
        </form>

        <div className="mt-6 text-center">
          <Link
            href="/auth/login"
            className="text-sm font-medium text-violet-700 hover:underline"
          >
            ← Back to login
          </Link>
        </div>
      </div>
    </main>
  );
}