"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Toaster, toast } from "sonner";
import { Logo } from "@/components/brand/Logo";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { Input } from "@/components/ui/FormInputs";
import { createBrowserSupabaseClient } from "@/lib/supabase/browser";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = searchParams.get("next") || "/admin";
  const errorParam = searchParams.get("error");

  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const [errorMsg, setErrorMsg] = React.useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg("");
    setLoading(true);
    try {
      const supabase = createBrowserSupabaseClient();
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (error) {
        setErrorMsg(error.message);
        toast.error(error.message);
        return;
      }
      toast.success("Signed in successfully.");
      const safeNext =
        nextPath.startsWith("/admin") && !nextPath.startsWith("/admin/login")
          ? nextPath
          : "/admin";
      router.push(safeNext);
      router.refresh();
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : "Unable to sign in. Check your Supabase configuration.";
      setErrorMsg(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-ivory px-4 py-12">
      <div className="w-full max-w-md rounded-3xl border border-sage/45 bg-white p-8 sm:p-10 shadow-[var(--shadow-soft)]">
        <div className="flex flex-col items-center text-center">
          <Link href="/">
            <Logo variant="horizontal" tone="dark" iconSize={42} />
          </Link>
          <h1 className="mt-6 font-display text-2xl font-semibold text-forest-deep">
            Organizer Dashboard
          </h1>
          <p className="mt-1.5 text-sm text-muted">
            Sign in with your authorized Roots to Wings administrator account.
          </p>
        </div>

        {errorParam === "unauthorized" ? (
          <div
            role="alert"
            className="mt-6 rounded-2xl border border-error-border bg-error-soft px-4 py-3 text-sm text-error-ink"
          >
            This account does not have administrator access. Please sign in with
            an authorized club administrator email.
          </div>
        ) : null}

        {errorParam === "config" ? (
          <div
            role="alert"
            className="mt-6 rounded-2xl border border-warning-border bg-warning-soft px-4 py-3 text-sm text-warning-ink"
          >
            Supabase environment variables are not configured in{" "}
            <code>.env.local</code> yet. See <code>docs/SETUP.md</code>.
          </div>
        ) : null}

        {errorMsg ? (
          <div
            role="alert"
            className="mt-6 rounded-2xl border border-error-border bg-error-soft px-4 py-3 text-sm text-error-ink"
          >
            {errorMsg}
          </div>
        ) : null}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <Field label="Email Address" htmlFor="admin-email" required>
            <Input
              id="admin-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@rootstowings.org"
            />
          </Field>

          <Field label="Password" htmlFor="admin-password" required>
            <Input
              id="admin-password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
            />
          </Field>

          <Button
            type="submit"
            variant="primary"
            size="lg"
            loading={loading}
            className="w-full mt-2"
          >
            Sign In
          </Button>
        </form>

        <div className="mt-6 pt-5 border-t border-sage/25 text-center">
          <Link
            href="/"
            className="text-xs font-medium text-muted hover:text-forest transition-colors"
          >
            ← Return to public website
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function AdminLoginPage() {
  return (
    <>
      <React.Suspense
        fallback={
          <div className="min-h-screen flex items-center justify-center bg-ivory text-sm text-muted">
            Loading...
          </div>
        }
      >
        <LoginForm />
      </React.Suspense>
      <Toaster position="bottom-right" richColors />
    </>
  );
}
