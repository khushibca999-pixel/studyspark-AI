import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const url = new URL(request.url);

  const code = url.searchParams.get("code");
  const next = url.searchParams.get("next");

  // Only permit local relative redirects.
  const safeNext =
    next &&
    next.startsWith("/") &&
    !next.startsWith("//")
      ? next
      : "/dashboard";

  if (!code) {
    return NextResponse.redirect(
      new URL(
        "/auth/login?error=Confirmation%20link%20invalid%20or%20expired",
        url.origin
      )
    );
  }

  const supabase = await createClient();

  const { error } =
    await supabase.auth.exchangeCodeForSession(code);

  if (error) {
    console.error("Auth callback error:", error.message);

    return NextResponse.redirect(
      new URL(
        "/auth/login?error=Authentication%20failed%20or%20link%20expired",
        url.origin
      )
    );
  }

  return NextResponse.redirect(
    new URL(safeNext, url.origin)
  );
}