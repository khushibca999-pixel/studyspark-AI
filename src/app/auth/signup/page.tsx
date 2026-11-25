
import Link from "next/link";
import { Sparkles } from "lucide-react";
import { signupAction } from "../actions";
import PasswordInput from "@/components/auth/password-input";
import GoogleButton from "@/components/auth/google-button";

type Props = {
  searchParams: Promise<{
    error?: string;
    success?: string;
  }>;
};

export default async function SignupPage({ searchParams }: Props) {
  const params = await searchParams;

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#faf7f0] p-4">
      <div className="grid w-full max-w-5xl overflow-hidden rounded-3xl border border-[#e8e4dc] bg-white shadow-sm md:grid-cols-2">

        {/* Left side */}
        <section className="hidden flex-col justify-between bg-[#202b46] p-10 text-white md:flex">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-[#7754c8] p-3">
              <Sparkles size={22} />
            </div>

            <div>
              <h1 className="font-bold">StudySpark AI</h1>
              <p className="text-xs text-slate-300">
                Your personal study workspace
              </p>
            </div>
          </div>

          <div>
            <div className="mb-6 text-8xl">🎓</div>

            <h2 className="text-3xl font-bold leading-tight">
              Make learning
              <br />
              feel easier.
            </h2>

            <p className="mt-4 leading-7 text-slate-300">
              Understand your materials, create flashcards,
              practice quizzes and build better learning habits.
            </p>
          </div>

          <p className="text-sm text-slate-400">
            Learn at your pace. Grow every day.
          </p>
        </section>

        {/* Signup form */}
        <section className="p-6 sm:p-10">
          <div className="mb-8 md:hidden">
            <div className="flex items-center gap-2 font-bold">
              <Sparkles className="text-[#7754c8]" />
              StudySpark AI
            </div>
          </div>

          <h2 className="text-2xl font-bold">Create your account</h2>

          <p className="mt-2 text-sm text-slate-500">
            Start your personal learning journey.
          </p>

          {/* Error message */}
          {params.error && (
            <div className="mt-5 rounded-xl bg-red-50 p-3 text-sm text-red-700">
              {params.error}
            </div>
          )}

          {/* Success message */}
          {params.success && (
            <div className="mt-5 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-700">
              {params.success}
            </div>
          )}

          {/* Email signup form */}
          <form action={signupAction} className="mt-6 space-y-4">

            {/* Name */}
            <div>
              <label
                htmlFor="display_name"
                className="mb-2 block text-sm font-medium"
              >
                Your name
              </label>

              <input
                id="display_name"
                name="display_name"
                type="text"
                autoComplete="name"
                placeholder="Enter your name"
                required
                minLength={2}
                maxLength={50}
                className="w-full rounded-xl border border-[#e8e4dc] px-4 py-3 outline-none focus:border-[#7754c8] focus:ring-2 focus:ring-[#ede5fa]"
              />
            </div>

            {/* Email */}
            <div>
              <label
                htmlFor="email"
                className="mb-2 block text-sm font-medium"
              >
                Email address
              </label>

              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                required
                className="w-full rounded-xl border border-[#e8e4dc] px-4 py-3 outline-none focus:border-[#7754c8] focus:ring-2 focus:ring-[#ede5fa]"
              />
            </div>

            {/* Password with show/hide */}
            <div>
              <label
                htmlFor="password"
                className="mb-2 block text-sm font-medium"
              >
                Password
              </label>

              <PasswordInput
                id="password"
                name="password"
                placeholder="Create a password"
                autoComplete="new-password"
                minLength={8}
              />
            </div>

            {/* Create account button */}
            <button
              type="submit"
              className="w-full rounded-xl bg-[#7754c8] px-4 py-3 font-semibold text-white transition hover:bg-[#6443b4]"
            >
              Create account
            </button>
          </form>

          {/* OR divider */}
          <div className="my-5 flex items-center gap-3">
            <div className="h-px flex-1 bg-slate-200" />

            <span className="text-xs text-slate-400">
              OR
            </span>

            <div className="h-px flex-1 bg-slate-200" />
          </div>

          {/* Google signup */}
          <GoogleButton />

          {/* Login link */}
          <p className="mt-6 text-center text-sm text-slate-500">
            Already have an account?{" "}
            <Link
              href="/auth/login"
              className="font-semibold text-[#7754c8] hover:underline"
            >
              Sign in
            </Link>
          </p>

          <p className="mt-5 text-center text-xs text-slate-400">
            By creating an account, you agree to use StudySpark AI
            responsibly.
          </p>
        </section>
      </div>
    </main>
  );
}
