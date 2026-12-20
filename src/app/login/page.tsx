import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import { createClient, currentUserId } from "@/lib/supabase/server";

import { Notice } from "../notice";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Sign in" };

async function RedirectIfSignedIn() {
  if (await currentUserId(await createClient())) redirect("/panel");
  return null;
}

export default function LoginPage(props: PageProps<"/login">) {
  return (
    <div className="mx-auto max-w-sm">
      <Suspense>
        <RedirectIfSignedIn />
        <Notice searchParams={props.searchParams} />
      </Suspense>
      <h1 className="mb-1 text-2xl font-bold tracking-tight">Your business on Vigos</h1>
      <p className="mb-6 text-stone-600">
        Sign in to view appointments and set your business hours.
      </p>
      <LoginForm />
    </div>
  );
}
