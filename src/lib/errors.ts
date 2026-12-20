// Turn database errors into messages a customer or owner can act on.

type PgError = { message?: string; code?: string } | null | undefined;

const BY_MESSAGE: Record<string, string> = {
  slot_unavailable: "That time is no longer available. Please choose another.",
  service_not_found: "This service is no longer available.",
  business_not_found: "We couldn’t find this business.",
  invalid_customer_data: "Check your name and phone number.",
};

const BY_CODE: Record<string, string> = {
  "23505": "This value is already in use.", // unique_violation
  "23514": "Some details are invalid.", // check_violation
  "23P01": "That time overlaps another appointment.", // exclusion_violation
  "42501": "You don’t have permission to do that.", // insufficient_privilege / RLS
};

export function friendlyError(
  error: PgError,
  fallback = "Something went wrong. Please try again.",
): string {
  if (!error) return fallback;
  for (const [key, text] of Object.entries(BY_MESSAGE)) {
    if (error.message?.includes(key)) return text;
  }
  return (error.code && BY_CODE[error.code]) || fallback;
}
