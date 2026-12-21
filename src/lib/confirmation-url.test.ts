import { afterEach, describe, expect, it, vi } from "vitest";

import { confirmationUrl } from "./confirmation-url";

afterEach(() => vi.unstubAllEnvs());

describe("email verification links", () => {
  it("uses the Netlify production address even when the request origin is local", () => {
    vi.stubEnv("VIGOS_SITE_URL", undefined);
    vi.stubEnv("URL", "https://booking-example.netlify.app/");
    expect(confirmationUrl("http://localhost:3000")).toBe(
      "https://booking-example.netlify.app/auth/confirm",
    );
  });

  it("uses the configured public domain for requests without an origin", () => {
    vi.stubEnv("VIGOS_SITE_URL", "https://book.example.org/");
    vi.stubEnv("URL", "https://booking-example.netlify.app");
    expect(confirmationUrl(null)).toBe("https://book.example.org/auth/confirm");
  });

  it("allows a local development server when no public address is configured", () => {
    vi.stubEnv("VIGOS_SITE_URL", undefined);
    vi.stubEnv("URL", undefined);
    expect(confirmationUrl("http://localhost:3000")).toBe("http://localhost:3000/auth/confirm");
  });
});
