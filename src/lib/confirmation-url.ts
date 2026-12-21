/** Netlify provides URL for the primary site, even on a deploy preview. */
export function confirmationUrl(requestOrigin: string | null): string {
  const site = process.env.VIGOS_SITE_URL?.trim() || process.env.URL?.trim() || requestOrigin;
  if (!site) throw new Error("Set VIGOS_SITE_URL to the public Vigos address.");
  const url = new URL(site);
  const local = ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname);
  if (url.protocol !== "https:" && !(local && url.protocol === "http:")) {
    throw new Error("The public Vigos address must use HTTPS.");
  }
  return new URL("/auth/confirm", url.origin).href;
}
