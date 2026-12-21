import type { EmailOtpType } from "@supabase/supabase-js";
import { redirect } from "next/navigation";
import type { NextRequest } from "next/server";

import { confirmDestination } from "@/lib/auth-notices";
import { createClient } from "@/lib/supabase/server";

/** Landing page of the sign-up confirmation email. */
export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const code = searchParams.get("code");
  const tokenHash = searchParams.get("token_hash");
  const type = searchParams.get("type") as EmailOtpType | null;

  let signedIn = false;
  const linkError = searchParams.has("error") || searchParams.has("error_code");

  if (!linkError) {
    const supabase = await createClient();
    if (code) {
      signedIn = !(await supabase.auth.exchangeCodeForSession(code)).error;
    } else if (tokenHash && type) {
      signedIn = !(await supabase.auth.verifyOtp({ type, token_hash: tokenHash })).error;
    }
  }

  // Keep the browser's public host even when a proxy uses localhost internally.
  // A code means Supabase already confirmed the email. A token hash still needs verification.
  redirect(confirmDestination({ linkError: linkError || (!code && !signedIn), signedIn }));
}
