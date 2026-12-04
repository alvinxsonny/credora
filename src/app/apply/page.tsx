"use client";

import { Suspense } from "react";
import dynamic from "next/dynamic";
import { AuthGuard } from "@/components/auth/auth-guard";
import { Skeleton } from "@/components/ui/skeleton";

const ApplyWorkspace = dynamic(
  () => import("@/components/apply/workspace").then((m) => m.ApplyWorkspace),
  {
    ssr: false,
    loading: () => (
      <div className="mx-auto max-w-4xl space-y-6 px-6 py-10">
        <Skeleton className="h-10 w-48" />
        <Skeleton className="h-16 w-full rounded-xl" />
        <Skeleton className="h-96 w-full rounded-xl" />
      </div>
    ),
  }
);

export default function ApplyPage() {
  return (
    <AuthGuard>
      {(ctx) => (
        <Suspense
          fallback={
            <div className="mx-auto max-w-4xl space-y-6 px-6 py-10">
              <Skeleton className="h-10 w-48" />
              <Skeleton className="h-96 w-full rounded-xl" />
            </div>
          }
        >
          <ApplyWorkspace ctx={ctx} />
        </Suspense>
      )}
    </AuthGuard>
  );
}
