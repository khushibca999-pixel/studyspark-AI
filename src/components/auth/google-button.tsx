"use client";

import { createClient } from "@/lib/supabase/client";
import { useState } from "react";

export default function GoogleButton() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleGoogleLogin() {
    setLoading(true);
    setError("");

    const supabase = createClient();

    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
      },
    });

    if (error) {
      setError("Unable to connect with Google. Please try again.");
      setLoading(false);
    }
  }

  return (
    <div className="space-y-2">
      <button
        type="button"
        onClick={handleGoogleLogin}
        disabled={loading}
        className="flex w-full items-center justify-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-60"
      >
        <svg
          width="20"
          height="20"
          viewBox="0 0 48 48"
          aria-hidden="true"
        >
          <path
            fill="#4285F4"
            d="M43.6 24.5c0-1.4-.1-2.8-.4-4.1H24v7.8h11c-.5 2.5-2 4.6-4.1 6v5h6.7c3.9-3.6 6-8.8 6-14.7z"
          />
          <path
            fill="#34A853"
            d="M24 44c5.6 0 10.3-1.9 13.7-5.2l-6.7-5c-1.9 1.3-4.2 2.1-7 2.1-5.4 0-10-3.7-11.6-8.6H5.5v5.2C8.9 39.5 16 44 24 44z"
          />
          <path
            fill="#FBBC05"
            d="M12.4 27.3c-.4-1.1-.7-2.2-.7-3.3s.3-2.3.7-3.3v-5.2H5.5C4 18.1 3 21 3 24s1 5.9 2.5 8.5l6.9-5.2z"
          />
          <path
            fill="#EA4335"
            d="M24 12.8c3 0 5.7 1 7.8 3.1l5.9-5.9C34.2 6.7 29.5 4 24 4 16 4 8.9 8.5 5.5 15.5l6.9 5.2c1.6-4.9 6.2-7.9 11.6-7.9z"
          />
        </svg>

        {loading ? "Connecting to Google..." : "Continue with Google"}
      </button>

      {error && (
        <p className="text-center text-sm text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}