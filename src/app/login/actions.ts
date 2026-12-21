"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";

import { confirmationUrl } from "@/lib/confirmation-url";
import { createClient } from "@/lib/supabase/server";
import { firstError } from "@/lib/validation";

const credentials = z.object({
  email: z.email("Enter a valid email address."),
  password: z.string().min(8, "Your password must be at least 8 characters long."),
  mode: z.enum(["signin", "signup"]),
});

export type AuthState = {
  error?: string;
  /** Sign-up worked and a confirmation email went to this address. */
  sentTo?: string;
  /** Sign-in was refused because this address isn't confirmed yet. */
  unconfirmed?: string;
};

const RATE_LIMITED = "We’ve already sent several emails. Wait a few minutes and try again.";

async function confirmUrl() {
  return confirmationUrl((await headers()).get("origin"));
}

export async function authenticate(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const parsed = credentials.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: firstError(parsed.error) };
  const { email, password, mode } = parsed.data;
  const supabase = await createClient();

  if (mode === "signin") {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error?.code === "email_not_confirmed") {
      return {
        error: "Verify your email first. Open the link we sent you.",
        unconfirmed: email,
      };
    }
    if (error) return { error: "Incorrect email or password." };
    redirect("/panel");
  }

  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { emailRedirectTo: await confirmUrl() },
  });
  if (error?.code === "over_email_send_rate_limit") return { error: RATE_LIMITED };
  if (error) return { error: "We couldn’t create your account. Check your details and try again." };
  // Email confirmation off: the user is already signed in
  if (data.session) redirect("/panel");
  // For privacy Supabase answers the same way when the email already exists, so the message
  // can't reveal who is registered.
  return { sentTo: email };
}

export async function resendConfirmation(email: string): Promise<{ ok?: boolean; error?: string }> {
  if (!z.email().safeParse(email).success) return { error: "Invalid email address." };
  const supabase = await createClient();
  const { error } = await supabase.auth.resend({
    type: "signup",
    email,
    options: { emailRedirectTo: await confirmUrl() },
  });
  if (error?.code === "over_email_send_rate_limit") return { error: RATE_LIMITED };
  if (error) return { error: "We couldn’t resend the email. Try again later." };
  return { ok: true };
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/");
}
