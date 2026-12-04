"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Copy, Check, LogOut, FileText, Plus } from "lucide-react";
import { AuthGuard, type AuthGuardContext } from "@/components/auth/auth-guard";
import { signOut } from "@/lib/auth-client";
import { clearLocalUserMarker } from "@/lib/local-auth-marker";
import { Logo } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";

interface ApplicationSummary {
  id: string;
  status: "draft" | "submitted";
  referenceNo: string | null;
  seq: number;
  createdAt: string;
  updatedAt: string;
}

interface DemoCredentials {
  email: string;
  password: string;
}

const emptySubscribe = () => () => {};

function getDemoCredsSnapshot(): string | null {
  try {
    return window.sessionStorage.getItem("credora:demoCredentials");
  } catch {
    return null;
  }
}

function DashboardContent({ ctx }: { ctx: AuthGuardContext }) {
  const router = useRouter();
  const [applications, setApplications] = useState<ApplicationSummary[]>([]);
  const [loadingApps, setLoadingApps] = useState(true);
  const [appsError, setAppsError] = useState<string | null>(null);
  const rawDemoCreds = useSyncExternalStore(
    emptySubscribe,
    getDemoCredsSnapshot,
    () => null
  );
  const demoCreds: DemoCredentials | null = rawDemoCreds
    ? (JSON.parse(rawDemoCreds) as DemoCredentials)
    : null;
  const [copiedField, setCopiedField] = useState<"email" | "password" | null>(
    null
  );
  const [creating, setCreating] = useState(false);

  async function handleCreateApplication() {
    setCreating(true);
    try {
      const res = await fetch("/api/applications", { method: "POST" });
      if (!res.ok) throw new Error("Failed to create application");
      const data = (await res.json()) as { application: { id: string } };
      router.push(`/apply?a=${data.application.id}`);
    } catch {
      setAppsError("Could not create a new application right now.");
      setCreating(false);
    }
  }

  useEffect(() => {
    let cancelled = false;
    async function load() {
      if (ctx.isOfflineFallback) {
        setLoadingApps(false);
        return;
      }
      try {
        const res = await fetch("/api/applications");
        if (!res.ok) {
          throw new Error("Failed to load applications");
        }
        const data = (await res.json()) as {
          applications: ApplicationSummary[];
        };
        if (!cancelled) {
          setApplications(data.applications ?? []);
        }
      } catch {
        if (!cancelled) {
          setAppsError("Could not load applications right now.");
        }
      } finally {
        if (!cancelled) setLoadingApps(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [ctx.isOfflineFallback]);

  async function handleSignOut() {
    clearLocalUserMarker();
    try {
      window.sessionStorage.removeItem("credora:demoCredentials");
    } catch {
      // Ignore
    }
    await signOut();
    router.replace("/sign-in");
  }

  async function copyText(text: string, field: "email" | "password") {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedField(field);
      setTimeout(() => setCopiedField(null), 1500);
    } catch {
      // Ignore clipboard failure
    }
  }

  return (
    <div className="min-h-screen bg-cloud-50 text-charcoal-900">
      <header className="border-b border-cloud-200 bg-cloud-50">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
          <Logo href="/" size="md" />

          <div className="flex items-center gap-4">
            <div className="text-right">
              <p className="text-sm font-medium text-charcoal-900">
                {ctx.name}
              </p>
              <p className="font-mono text-xs text-charcoal-600">{ctx.email}</p>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleSignOut}
              className="border-cloud-200 bg-cloud-100 text-charcoal-900 hover:bg-cloud-200/60"
            >
              <LogOut className="mr-1.5 h-3.5 w-3.5" />
              Sign out
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl space-y-6 px-6 py-10">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold tracking-[-0.03em]">
              Your loan applications
            </h1>
            <p className="mt-1 text-sm text-charcoal-600">
              Demo environment only. Do not enter real personal data.
            </p>
          </div>
          <Button
            type="button"
            disabled={creating || ctx.isOfflineFallback}
            onClick={handleCreateApplication}
            className="bg-charcoal-900 text-white hover:bg-charcoal-800"
          >
            <Plus className="mr-1.5 h-4 w-4" />
            {creating ? "Creating…" : "Start new application"}
          </Button>
        </div>

        {demoCreds ? (
          <section className="rounded-xl border border-orange-500/30 bg-orange-100/40 p-5">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <h2 className="text-sm font-semibold text-charcoal-900">
                  Use on another device
                </h2>
                <p className="mt-1 text-xs text-charcoal-600">
                  Sign in with these throwaway demo credentials on a second
                  browser or phone to test cross-device resume and sync.
                </p>
              </div>
              <div className="flex flex-wrap gap-3 font-mono text-xs">
                <button
                  type="button"
                  onClick={() => copyText(demoCreds.email, "email")}
                  className="inline-flex items-center gap-2 rounded-lg border border-cloud-200 bg-cloud-50 px-3 py-1.5 text-charcoal-900 hover:border-orange-500"
                >
                  <span>{demoCreds.email}</span>
                  {copiedField === "email" ? (
                    <Check className="h-3.5 w-3.5 text-orange-500" />
                  ) : (
                    <Copy className="h-3.5 w-3.5 text-charcoal-600" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => copyText(demoCreds.password, "password")}
                  className="inline-flex items-center gap-2 rounded-lg border border-cloud-200 bg-cloud-50 px-3 py-1.5 text-charcoal-900 hover:border-orange-500"
                >
                  <span>{demoCreds.password}</span>
                  {copiedField === "password" ? (
                    <Check className="h-3.5 w-3.5 text-orange-500" />
                  ) : (
                    <Copy className="h-3.5 w-3.5 text-charcoal-600" />
                  )}
                </button>
              </div>
            </div>
          </section>
        ) : null}

        {loadingApps ? (
          <div className="grid gap-4 sm:grid-cols-2">
            <Skeleton className="h-36 w-full rounded-xl bg-cloud-100" />
            <Skeleton className="h-36 w-full rounded-xl bg-cloud-100" />
          </div>
        ) : appsError ? (
          <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-sm text-red-700">
            {appsError}
          </div>
        ) : applications.length === 0 ? (
          <div className="rounded-xl border border-cloud-200 bg-cloud-100 p-10 text-center">
            <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-xl border border-cloud-200 bg-cloud-50 text-charcoal-600">
              <FileText className="h-5 w-5" />
            </div>
            <h2 className="text-base font-semibold tracking-[-0.02em]">
              No applications yet
            </h2>
            <p className="mt-1 text-sm text-charcoal-600">
              Your saved and in-progress loan applications will appear here.
            </p>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            {applications.map((app) => (
              <div
                key={app.id}
                className="flex flex-col justify-between rounded-xl border border-cloud-200 bg-cloud-100 p-5"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs text-charcoal-600">
                      {app.referenceNo ?? `DRAFT-${app.id.slice(0, 8)}`}
                    </span>
                    <Badge
                      variant="outline"
                      className="border-cloud-200 bg-cloud-50 capitalize text-charcoal-900"
                    >
                      {app.status}
                    </Badge>
                  </div>
                  <p className="mt-3 text-sm font-medium text-charcoal-900">
                    Loan Application
                  </p>
                  <p className="mt-1 font-mono text-xs text-charcoal-600">
                    Revision seq {app.seq}
                  </p>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-cloud-200 pt-3">
                  <span className="text-xs text-charcoal-600">
                    Updated {new Date(app.updatedAt).toLocaleDateString()}
                  </span>
                  <Link
                    href={`/apply?a=${app.id}`}
                    className="inline-flex items-center gap-1 text-xs font-medium text-orange-500 hover:text-orange-400"
                  >
                    {app.status === "submitted" ? "View" : "Continue"}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

export default function DashboardPage() {
  return <AuthGuard>{(ctx) => <DashboardContent ctx={ctx} />}</AuthGuard>;
}
