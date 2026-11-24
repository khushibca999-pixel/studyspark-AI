import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET() {
  try {
    const supabase = await createClient();

    const { data, error } = await supabase
      .from("phase1_connection_check")
      .select("id, label")
      .limit(1)
      .single();

    if (error) {
      return NextResponse.json(
        {
          status: "error",
          message: error.message,
        },
        { status: 500 }
      );
    }

    return NextResponse.json({
      status: "connected",
      database: "Supabase",
      test: data.label,
    });
  } catch {
    return NextResponse.json(
      {
        status: "error",
        message: "Unable to connect to Supabase.",
      },
      { status: 500 }
    );
  }
}