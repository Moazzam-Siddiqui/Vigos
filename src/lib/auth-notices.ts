// Messages shown after following the link in the confirmation email.

export const NOTICES = {
  verified: {
    tone: "success",
    title: "Email verified!",
    text: "You can now sign in with your email and password.",
  },
  welcome: {
    tone: "success",
    title: "Email verified!",
    text: "Welcome to Vigos. Set up your business to get started.",
  },
  "link-expired": {
    tone: "error",
    title: "This link is no longer valid",
    text: "The link expired or has already been used. Sign in if your account is active. Otherwise, request another verification email.",
  },
} as const;

export type NoticeKey = keyof typeof NOTICES;

export function isNoticeKey(value: unknown): value is NoticeKey {
  return typeof value === "string" && value in NOTICES;
}

type ConfirmOutcome = {
  /** Supabase sends error params when the link expired or was already used. */
  linkError: boolean;
  /** Whether a session could be opened in this browser. */
  signedIn: boolean;
};

/**
 * Where to send the user after the confirmation link.
 *
 * Supabase verifies the email before redirecting here, so if there is no error the address
 * IS confirmed even when no session can be opened (e.g. the link was opened in the mail app's
 * browser, which doesn't have the sign-up cookies). In that case we ask them to sign in.
 */
export function confirmDestination({ linkError, signedIn }: ConfirmOutcome): string {
  if (linkError) return "/login?notice=link-expired";
  return signedIn ? "/panel?notice=welcome" : "/login?notice=verified";
}
