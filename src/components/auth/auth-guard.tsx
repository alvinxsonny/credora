"use client";

import { useEffect, useSyncExternalStore, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { WifiOff, ArrowRight } from "lucide-react";
import { useSession } from "@/lib/auth-client";
import {
  getLocalUserMarker,
  setLocalUserMarker,
} from "@/lib/local-auth-marker";

export interface AuthGuardContext {
  userId: string;
  name: string;
  email: string;
  isDemo: boolean;
  isOfflineFallback: boolean;
}

interface AuthGuardProps {
  children: (ctx: AuthGuardContext) => ReactNode;
}

function subscribeOnline(callback: () => void) {
  window.addEventListener("online", callback);
  window.addEventListener("offline", callback);
  return () => {
    window.removeEventListener("online", callback);
    window.removeEventListener("offline", callback);
  };
}

const emptySubscribe = () => () => {};

function getLocalMarkerSnapshot(): string | null {
  try {
    return window.localStorage.getItem("credora:lastUser");
  } catch {
    return null;
  }
}

export function AuthGuard({ children }: AuthGuardProps) {
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const isOnline = useSyncExternalStore(
    subscribeOnline,
    () => navigator.onLine,
    () => true
  );
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
  const rawMarker = useSyncExternalStore(
    emptySubscribe,
    getLocalMarkerSnapshot,
    () => null
  );
  const offlineMarker = rawMarker ? getLocalUserMarker() : null;

  useEffect(() => {
    if (session?.user) {
      setLocalUserMarker({
        userId: session.user.id,
        name: session.user.name,
        email: session.user.email,
        isDemo: Boolean((session.user as { isDemo?: boolean }).isDemo),
      });
    }
  }, [session]);

  useEffect(() => {
    if (!mounted || isPending) return;
    if (!session?.user && isOnline) {
      router.replace("/sign-in");
    }
  }, [mounted, isPending, session, isOnline, router]);

  if (!mounted || (isPending && isOnline)) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-cloud-50 px-6">
        <div className="flex items-center gap-3 text-sm text-charcoal-600">
          <span className="h-2 w-2 animate-pulse rounded-full bg-orange-500" />
          <span>Checking your session…</span>
        </div>
      </div>
    );
  }

  if (session?.user) {
    return (
      <>
        {children({
          userId: session.user.id,
          name: session.user.name,
          email: session.user.email,
          isDemo: Boolean((session.user as { isDemo?: boolean }).isDemo),
          isOfflineFallback: false,
        })}
      </>
    );
  }

  if (!isOnline && offlineMarker) {
    return (
      <>
        {children({
          userId: offlineMarker.userId,
          name: offlineMarker.name,
          email: offlineMarker.email,
          isDemo: Boolean(offlineMarker.isDemo),
          isOfflineFallback: true,
        })}
      </>
    );
  }

  if (!isOnline && !offlineMarker) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-cloud-50 px-6 text-center">
        <div className="w-full max-w-md rounded-xl border border-cloud-200 bg-cloud-100 p-8">
          <div className="mx-auto mb-4 flex h-11 w-11 items-center justify-center rounded-xl border border-cloud-200 bg-cloud-50 text-charcoal-900">
            <WifiOff className="h-5 w-5" />
          </div>
          <h1 className="text-xl font-semibold tracking-[-0.03em] text-charcoal-900">
            Sign in needed
          </h1>
          <p className="mt-2 text-sm text-charcoal-600">
            You are offline and there is no saved Credora session on this
            device yet. Connect to the internet once to sign in and sync your
            applications.
          </p>
          <div className="mt-6 flex justify-center">
            <Link
              href="/sign-in"
              className="inline-flex items-center gap-2 rounded-lg bg-orange-500 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-orange-400"
            >
              Go to sign in
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return null;
}
