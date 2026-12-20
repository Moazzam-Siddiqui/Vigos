import Link from "next/link";

const DEMO_SLUG = "studio-80";

const FEATURES = [
  {
    title: "24/7 booking",
    text: "Customers choose a service, date, and time on their phone. No calls or messages needed.",
  },
  {
    title: "No double bookings",
    text: "Only one customer can book a time slot, even if two people select it at the same moment.",
  },
  {
    title: "Private customer details",
    text: "Only you can see your customers’ names and phone numbers. Each business has its own private dashboard.",
  },
];

export default function Home() {
  return (
    <div className="space-y-16 py-6">
      <section className="mx-auto max-w-2xl text-center">
        <p className="bg-brand-100 text-brand-700 mb-4 inline-block rounded-full px-3 py-1 text-sm font-medium">
          For barbershops, spas, clinics, and more
        </p>
        <h1 className="text-4xl font-bold tracking-tight text-balance sm:text-5xl">
          Let customers book appointments anytime
        </h1>
        <p className="mt-4 text-lg text-balance text-stone-600">
          Create your booking page in a minute and share it on WhatsApp or Instagram.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href={`/b/${DEMO_SLUG}`} className="btn-primary px-6 py-3 text-base">
            Try a booking
          </Link>
          <Link href="/login" className="btn-secondary px-6 py-3 text-base">
            Set up my business
          </Link>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-3">
        {FEATURES.map((f) => (
          <div key={f.title} className="card">
            <h2 className="font-semibold">{f.title}</h2>
            <p className="mt-2 text-sm text-stone-600">{f.text}</p>
          </div>
        ))}
      </section>
    </div>
  );
}
