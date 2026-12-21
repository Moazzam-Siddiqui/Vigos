# Vigos

**Online booking for small businesses — barbershops, spas, clinics — built with Next.js 16 and Supabase.**

[![CI](https://github.com/Moazzam-Siddiqui/Vigos/actions/workflows/ci.yml/badge.svg)](https://github.com/Moazzam-Siddiqui/Vigos/actions/workflows/ci.yml)
![Next.js](https://img.shields.io/badge/Next.js-16-black)
![Supabase](https://img.shields.io/badge/Supabase-Postgres%2017-3ecf8e)
[![License](https://img.shields.io/badge/license-Commercial-blue)](LICENSE)

Maintained by [Moazzam](https://github.com/Moazzam-Siddiqui).
Commercial use of Vigos requires a [paid license](LICENSE).

Customers pick a service, a day and a free time slot and book in three steps from their phone.
Owners get a panel with upcoming appointments, services and opening hours. The interesting part
is underneath: **the database itself guarantees that two people can never book the same slot**,
and customers' data is protected by row level security that is tested on every commit.

<p align="center">
  <img src="docs/booking.png" alt="Booking page: services, days and free time slots" width="720">
</p>

<p align="center">
  <img src="docs/home.png" alt="Landing page" width="470">
  &nbsp;
  <img src="docs/booking-mobile.png" alt="Booking confirmation on mobile" width="190">
</p>

## Highlights

- **No double bookings, even under concurrency.** An `EXCLUDE USING gist` constraint on
  `tstzrange(starts_at, ends_at)` rejects overlapping confirmed appointments at the database level.
  If two customers click the same slot in the same millisecond, Postgres picks a winner and the
  other one gets a friendly "that slot was just taken" message with refreshed availability.
- **Row level security on every table.** Visitors can read a business, its active services and
  hours, but never another customer's name or phone. Owners only see and change their own data,
  and can cancel an appointment but not move it (column-level `GRANT UPDATE (status)`).
- **Booking logic in the database.** `available_slots()` and `book_appointment()` compute and
  validate free 15-minute slots in the business' timezone. They are `SECURITY DEFINER` functions
  kept in a `private` schema the API doesn't expose, behind thin `SECURITY INVOKER` wrappers.
- **Database tests without Docker.** The real migrations run in [PGlite](https://pglite.dev)
  (Postgres compiled to WebAssembly) inside Vitest, switching between the `anon` and
  `authenticated` roles to prove each policy. CI runs them in seconds.
- **Next.js 16 with Cache Components.** Pages ship a static shell instantly and stream the
  dynamic parts (availability, the owner's appointments) inside `<Suspense>`.

## Architecture

```mermaid
flowchart LR
    subgraph Browser
      C[Customer] -->|/b/slug| BP[Booking page]
      O[Owner] -->|/panel| PP[Owner panel]
    end
    subgraph Next.js 16
      BP --> SA[Server Functions<br/>zod validation]
      PP --> SA
      PX[proxy.ts<br/>session refresh]
    end
    subgraph Supabase
      SA -->|anon / user JWT| API[PostgREST]
      API --> RLS{{Row level security}}
      RLS --> T[(businesses · services<br/>working_hours · appointments)]
      API -->|rpc| W[public wrappers<br/>SECURITY INVOKER]
      W --> P[private.book_appointment<br/>private.available_slots]
      P --> T
      T --- EX[EXCLUDE constraint:<br/>no overlapping bookings]
    end
```

The app never uses a service-role key: every query runs as the visitor or the signed-in owner,
so the database is the single place that decides who can see or change what.

## Security checks

See the database checks in [`tests/db/security.test.ts`](tests/db/security.test.ts) and
[`tests/db/booking.test.ts`](tests/db/booking.test.ts). The private schema also needs to stay
outside the list of exposed schemas in Supabase.

| Attempt                                    | Result                                            |
| ------------------------------------------ | ------------------------------------------------- |
| Read `appointments` as a visitor           | `[]` (RLS hides every row)                        |
| Insert an appointment directly             | `permission denied` (only `book_appointment` can) |
| Call the `private` schema through the API  | `Invalid schema: private`                         |
| Book a slot that is already taken          | `slot_unavailable`                                |
| Owner A reads or edits owner B's data      | 0 rows                                            |
| Owner moves an appointment to another time | `permission denied` (status only)                 |
| `TRUNCATE` from the API roles              | `permission denied` (TRUNCATE bypasses RLS)       |

## Tech stack

Next.js 16 (App Router, Server Functions, Cache Components) · React 19 · TypeScript ·
Tailwind CSS 4 · Supabase (Postgres 17, Auth, RLS) · zod · Vitest · PGlite · Playwright (screenshots)

## Running locally

New businesses use India Standard Time (IST, UTC+05:30). Each business's time zone
determines its opening hours and booking dates. PostgreSQL stores appointments as
absolute timestamps. Prices remain in Colombian pesos (COP).

1. Create a free project at [supabase.com](https://supabase.com) and run the files in
   [`supabase/migrations`](supabase/migrations) in order (SQL editor or `supabase db push`).
2. Configure the app:

   ```bash
   git clone https://github.com/Moazzam-Siddiqui/Vigos && cd Vigos
   npm install
   cp .env.example .env.local   # fill in your project URL and publishable key
   npm run dev
   ```

3. Configure Supabase Auth before creating accounts.
   - Enable email signups and email confirmation.
   - In **Authentication → URL Configuration**, set **Site URL** to your public site,
     for example `https://your-site.netlify.app`. Under **Redirect URLs**, add
     `https://your-site.netlify.app/auth/confirm`. Save both changes.
   - Netlify supplies the primary site address through `URL`. To override it, set
     `VIGOS_SITE_URL` to your public HTTPS address. For local testing you can also
     allow `http://localhost:3000/auth/confirm` and open the email on the same computer.
   - Use `{{ .ConfirmationURL }}` as the confirmation email link. After changing URL
     settings, request a fresh email. Existing links keep their original destination.
   - Configure an email provider under Auth SMTP settings to send to customers.
     The built-in sender is limited to authorized project team addresses.
     See [Supabase email delivery](https://supabase.com/docs/guides/auth/auth-smtp).
   - Use Vigos as the sender name and keep the confirmation template in English.

4. Open <http://localhost:3000>, create an account, create your business and share
   `/b/your-slug`. To enable **Try a booking** on the home page, create a business with the
   address `studio-80` and add a service. The button opens `/b/studio-80`.

Account creation requests a verification email from Supabase. Follow the email link
to confirm the address and return to Vigos, then sign in. The automated tests use
local test data and do not send email. The screenshots also use sample business data.

## Tests

```bash
npm test             # unit + database tests (no Docker, no Supabase account needed)
npm run lint
npm run typecheck
npm run format:check
```

| Suite                       | What it covers                                                                                                                             |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| `tests/db/booking.test.ts`  | slot grid, overlaps, cancellations, closed days, 60-day window, past times, phone normalization, constraint as last line of defense        |
| `tests/db/security.test.ts` | every RLS policy and grant, as `anon` and as two different owners; no `SECURITY DEFINER` in the exposed schema; RLS enabled on every table |
| `src/lib/*.test.ts`         | timezone-aware dates, English dates and times (COP, 12-hour clock), validation, error messages                                             |

## Project structure

```text
supabase/migrations/     schema, RLS, booking functions (+ hardening after the advisors)
src/app/
├── page.tsx             landing
├── b/[slug]/            public booking page + Server Functions
├── panel/               owner dashboard: appointments, services, hours
├── login/               email + password auth
└── auth/confirm/        email confirmation callback
src/lib/                 Supabase clients, validation, dates, error messages
src/proxy.ts             refreshes the auth session on each request
tests/db/                PGlite harness + database tests
```

## Design decisions

- **Why put the booking rules in Postgres?** Availability and double-booking are data integrity
  problems. Keeping them next to the data means every client (this app, a future mobile app or
  a chatbot) gets the same guarantees, and a race condition can't sneak past an application check.
- **Why 15-minute slots computed on the fly?** No slot table to keep in sync: changing hours or a
  service duration is reflected immediately.
- **Why one business per owner?** It keeps the model and the RLS simple for the first version;
  multi-location support would add a `members` table.

## Roadmap

- [ ] WhatsApp / email reminders the day before
- [ ] Several staff members per business, each with their own calendar
- [ ] Customers cancel their own booking with a private link
- [ ] Rate limiting on public bookings

## License

Contact [Moazzam Ahmad Siddiqui](https://github.com/Moazzam-Siddiqui) to agree on a fee
and sign a [Vigos Commercial License](LICENSE) before commercial use. No noncommercial
license is granted.
