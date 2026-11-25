import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const supabase = await createClient();

  const { data: claimsData, error } =
    await supabase.auth.getClaims();

  const userId = claimsData?.claims?.sub;

  if (error || !userId) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401 }
    );
  }

  const url = new URL(request.url);

  // If id is provided, query that profile.
  // If not, query the logged-in user's profile.
  const requestedId = url.searchParams.get("id") || userId;

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("id, display_name, created_at")
    .eq("id", requestedId)
    .maybeSingle();

  if (profileError) {
    return NextResponse.json(
      { error: "Profile query failed." },
      { status: 500 }
    );
  }

  return NextResponse.json({
    authenticated: true,
    requestedId,
    profile,
  });
}