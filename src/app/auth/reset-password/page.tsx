import Link from "next/link";
import PasswordInput from "@/components/auth/password-input";
import { resetPasswordAction } from "@/app/auth/actions";

type PageProps = {
  searchParams: Promise<{
    error?: string;
  }>;
};

export default async function ResetPasswordPage({
  searchParams,
}: PageProps) {
  const params = await searchParams;

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#FAF8F5] px-4 py-10">
      <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">

        <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-100 text-violet-700">
          <span className="text-xl">🔑</span>
        </div>

        <h1 className="text-2xl font-bold text-foreground">
          Create a new password
        </h1>

        <p className="mt-2 text-sm leading-6 text-slate-500">
          Choose a new password for your StudySpark AI account.
        </p>

        {params.error && (
          <div className="mt-5 rounded-xl bg-red-50 p-3 text-sm text-red-700">
            {params.error}
          </div>
        )}

        <form
          action={resetPasswordAction}
          className="mt-6 space-y-4"
        >
          <div>
            <label
              htmlFor="password"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              New password
            </label>

            <PasswordInput
              id="password"
              name="password"
              placeholder="Create a new password"
              autoComplete="new-password"
              minLength={8}
            />
          </div>

          <div>
            <label
              htmlFor="confirmPassword"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              Confirm new password
            </label>

            <PasswordInput
              id="confirmPassword"
              name="confirmPassword"
              placeholder="Enter password again"
              autoComplete="new-password"
              minLength={8}
            />
          </div>

          <button
            type="submit"
            className="w-full rounded-xl bg-[#762B3D] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#622132]"
          >
            Update password
          </button>
        </form>

        <div className="mt-6 text-center">
          <Link
            href="/auth/login"
            className="text-sm font-medium text-violet-700 hover:underline"
          >
            Back to login
          </Link>
        </div>
      </div>
    </main>
  );
}