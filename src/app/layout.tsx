import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Link from "next/link";

import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: { default: "Vigos · Online booking for your business", template: "%s · Vigos" },
  description:
    "Let customers book appointments online, anytime. Vigos works for barbershops, spas, clinics, and more.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      {/* Browser extensions can add body attributes before React hydrates. */}
      <body suppressHydrationWarning className="flex min-h-full flex-col">
        <header className="border-b border-stone-200 bg-white/80 backdrop-blur">
          <nav className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
            <Link href="/" className="flex items-center gap-2 text-lg font-bold tracking-tight">
              <span
                aria-hidden="true"
                className="bg-brand-600 grid size-8 place-items-center rounded-lg text-white"
              >
                V
              </span>
              Vigos
            </Link>
            <Link href="/panel" className="btn-secondary">
              My business
            </Link>
          </nav>
        </header>
        <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8">{children}</main>
        <footer className="border-t border-stone-200 py-6 text-center text-sm text-stone-500">
          Vigos · Maintained by Moazzam ·{" "}
          <a
            className="underline hover:text-stone-800"
            href="https://github.com/Moazzam-Siddiqui/Vigos"
          >
            GitHub
          </a>
        </footer>
      </body>
    </html>
  );
}
