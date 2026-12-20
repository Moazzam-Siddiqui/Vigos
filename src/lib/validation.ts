import { z } from "zod";

// Mirrors the CHECK constraints in the database so users get errors before a round trip.

export const RESERVED_SLUGS = ["admin", "api", "auth", "login", "panel", "b", "www"];

export const phoneSchema = z
  .string()
  .transform((v) => v.replace(/[\s()-]/g, ""))
  .pipe(z.string().regex(/^\+?[0-9]{7,15}$/, "Enter a valid phone number with 7 to 15 digits."));

export const bookingSchema = z.object({
  slug: z.string().min(1),
  serviceId: z.uuid(),
  startsAt: z.iso.datetime({ offset: true }),
  name: z.string().trim().min(2, "Enter your name.").max(80),
  phone: phoneSchema,
});

export const businessSchema = z.object({
  name: z.string().trim().min(2, "The name is too short.").max(80),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .min(3, "Use at least 3 characters for the address.")
    .max(40)
    .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Use only lowercase letters, numbers, and hyphens.")
    .refine((s) => !RESERVED_SLUGS.includes(s), "This address is reserved."),
});

export const serviceSchema = z.object({
  name: z.string().trim().min(2, "The name is too short.").max(60),
  duration: z.coerce
    .number()
    .int()
    .min(5, "The minimum duration is 5 minutes.")
    .max(480, "The maximum duration is 8 hours."),
  price: z.coerce.number().int().min(0, "The price cannot be negative."),
});

const time = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Enter a valid time.");

export const hoursSchema = z
  .array(
    z
      .object({ weekday: z.number().int().min(0).max(6), opensAt: time, closesAt: time })
      .refine((d) => d.opensAt < d.closesAt, "Closing time must be after opening time."),
  )
  .max(7);

/** Turn a business name into a suggested URL slug: "Studio 80 Barbershop" -> "studio-80-barbershop". */
export function slugify(name: string): string {
  return name
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40)
    .replace(/-+$/, "");
}

export function firstError(error: z.ZodError): string {
  return error.issues[0]?.message ?? "Check your details.";
}
