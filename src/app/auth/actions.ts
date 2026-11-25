"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import {
  signupSchema,
  loginSchema,
} from "@/lib/validations/auth";

import { z } from "zod";

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export async function signupAction(formData: FormData) {
  const parsed = signupSchema.safeParse({
    display_name: formData.get("display_name"),
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    redirect(
      "/auth/signup?error=" +
        encodeURIComponent(parsed.error.issues[0].message)
    );
  }

  const { display_name, email, password } = parsed.data;

  const supabase = await createClient();

  const { error } = await supabase.auth.signUp({
    email,
    password,

    options: {
      data: {
        display_name,
      },

      emailRedirectTo: `${SITE_URL}/auth/callback`,
    },
  });

  if (error) {
    console.error("Signup error:", error.message);

    redirect(
      "/auth/signup?error=" +
        encodeURIComponent(
          "Unable to create your account. Please try again."
        )
    );
  }

  redirect(
    "/auth/signup?success=" +
      encodeURIComponent(
        "Account request received. Check your email to verify your account."
      )
  );
}


export async function loginAction(formData: FormData) {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    redirect(
      "/auth/login?error=" +
        encodeURIComponent(parsed.error.issues[0].message)
    );
  }

  const { email, password } = parsed.data;

  const supabase = await createClient();

  const { error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    redirect(
      "/auth/login?error=" +
        encodeURIComponent(
          "Invalid email or password, or your email is not verified."
        )
    );
  }

  redirect("/dashboard");
}


export async function logoutAction() {
  const supabase = await createClient();

  await supabase.auth.signOut();

  redirect("/auth/login?success=You%20have%20signed%20out.");
}

export async function forgotPasswordAction(formData: FormData) {
  const email = String(formData.get("email") || "")
    .trim()
    .toLowerCase();

  const emailSchema = z.string().email();

  if (!emailSchema.safeParse(email).success) {
    redirect(
      "/auth/forgot-password?error=" +
        encodeURIComponent("Please enter a valid email address.")
    );
  }

  const supabase = await createClient();

  const { error } = await supabase.auth.resetPasswordForEmail(
    email,
    {
      redirectTo: `${SITE_URL}/auth/callback?next=/auth/reset-password`,
    }
  );

  if (error) {
    console.error("Password recovery error:", error.message);

    redirect(
      "/auth/forgot-password?error=" +
        encodeURIComponent("Unable to send the recovery email. Please try again.")
    );
  }

  redirect(
    "/auth/forgot-password?success=" +
      encodeURIComponent(
        "If an account exists with this email, a recovery link has been sent."
      )
  );
}

export async function resetPasswordAction(formData: FormData) {
  const password = String(formData.get("password") || "");
  const confirmPassword = String(
    formData.get("confirmPassword") || ""
  );

  if (password.length < 8) {
    redirect(
      "/auth/reset-password?error=" +
        encodeURIComponent("Password must contain at least 8 characters.")
    );
  }

  if (password.length > 72) {
    redirect(
      "/auth/reset-password?error=" +
        encodeURIComponent("Password is too long.")
    );
  }

  if (password !== confirmPassword) {
    redirect(
      "/auth/reset-password?error=" +
        encodeURIComponent("Passwords do not match.")
    );
  }

  const supabase = await createClient();

  const { data: claimsData, error: authError } =
    await supabase.auth.getClaims();

  const userId = claimsData?.claims?.sub;

  if (authError || !userId) {
    redirect(
      "/auth/login?error=" +
        encodeURIComponent("Your recovery session has expired. Please request a new link.")
    );
  }

  const { error } = await supabase.auth.updateUser({
    password,
  });

  if (error) {
    console.error("Password update error:", error.message);

    redirect(
      "/auth/reset-password?error=" +
        encodeURIComponent("Unable to update password. Please try again.")
    );
  }

  await supabase.auth.signOut();

  redirect(
    "/auth/login?success=" +
      encodeURIComponent("Your password has been updated. Please log in.")
  );
}