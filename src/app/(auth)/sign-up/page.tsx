"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { signIn, signUp, useSession } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";

export default function SignUpPage() {
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!isPending && session?.user) {
      router.replace("/dashboard");
    }
  }, [isPending, session, router]);

  async function handleEmailSignUp(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await signUp.email({
        name: name.trim(),
        email: email.trim(),
        password,
        callbackURL: "/dashboard",
      });
      if (res.error) {
        setError(res.error.message ?? "Unable to create account.");
      } else {
        router.push("/dashboard");
      }
    } catch {
      setError("Network error while creating account.");
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogleSignUp() {
    setError(null);
    setLoading(true);
    try {
      await signIn.social({
        provider: "google",
        callbackURL: "/dashboard",
      });
    } catch {
      setError("Unable to start Google sign-in.");
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-cloud-50 px-4 py-12 text-charcoal-900">
      <div className="w-full max-w-md rounded-xl border border-cloud-200 bg-cloud-100 p-8">
        <Link href="/" className="inline-flex items-center gap-2">
          <span className="text-xl font-semibold tracking-[-0.03em]">
            Credora
          </span>
          <span
            aria-hidden="true"
            className="inline-flex h-5 w-5 items-center justify-center rounded-md bg-orange-500 text-white"
          >
            <ArrowRight className="h-3 w-3 stroke-[2.5]" />
          </span>
        </Link>

        <h1 className="mt-6 text-2xl font-semibold tracking-[-0.03em]">
          Create your account
        </h1>
        <p className="mt-1.5 text-sm text-charcoal-600">
          Demo environment only. Do not enter real personal data.
        </p>

        <div className="mt-6">
          <Button
            type="button"
            variant="outline"
            onClick={handleGoogleSignUp}
            disabled={loading}
            className="w-full border-cloud-200 bg-cloud-50 text-charcoal-900 hover:bg-cloud-200/50"
          >
            Continue with Google
          </Button>
        </div>

        <div className="my-6 flex items-center gap-3 text-xs uppercase tracking-wider text-charcoal-600">
          <span className="h-px flex-1 bg-cloud-200" />
          <span>or with email</span>
          <span className="h-px flex-1 bg-cloud-200" />
        </div>

        <form onSubmit={handleEmailSignUp} className="space-y-4">
          <div>
            <label
              htmlFor="name"
              className="block text-xs font-medium text-charcoal-900"
            >
              Full name
            </label>
            <input
              id="name"
              type="text"
              required
              autoComplete="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Aarav Mehta"
              className="mt-1.5 w-full rounded-lg border border-cloud-200 bg-cloud-50 px-3 py-2 text-sm text-charcoal-900 outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20"
            />
          </div>

          <div>
            <label
              htmlFor="email"
              className="block text-xs font-medium text-charcoal-900"
            >
              Email
            </label>
            <input
              id="email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="mt-1.5 w-full rounded-lg border border-cloud-200 bg-cloud-50 px-3 py-2 text-sm text-charcoal-900 outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20"
            />
          </div>

          <div>
            <label
              htmlFor="password"
              className="block text-xs font-medium text-charcoal-900"
            >
              Password
            </label>
            <input
              id="password"
              type="password"
              required
              minLength={8}
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 8 characters"
              className="mt-1.5 w-full rounded-lg border border-cloud-200 bg-cloud-50 px-3 py-2 text-sm text-charcoal-900 outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20"
            />
          </div>

          {error ? (
            <p
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700"
            >
              {error}
            </p>
          ) : null}

          <Button
            type="submit"
            disabled={loading}
            className="w-full bg-charcoal-900 text-white hover:bg-charcoal-800"
          >
            {loading ? "Creating account…" : "Create account"}
          </Button>
        </form>

        <p className="mt-6 text-center text-xs text-charcoal-600">
          Already have an account?{" "}
          <Link
            href="/sign-in"
            className="font-medium text-orange-500 hover:text-orange-400"
          >
            Sign in
          </Link>
        </p>
      </div>
    </main>
  );
}
