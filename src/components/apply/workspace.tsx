"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, ArrowRight, Info, WifiOff, AlertTriangle } from "lucide-react";
import type { AuthGuardContext } from "@/components/auth/auth-guard";
import {
  useApplicationFields,
  useBootstrapApplication,
  useLocalDb,
  usePermissions,
} from "@/client/hooks";
import { useSyncEngine } from "@/client/engine";
import {
  getOwnSnapshot,
  restoreScrollAndFocus,
  saveSnapshotDebounced,
  saveSnapshotNow,
} from "@/client/snapshot";
import type { StepNumber } from "@/lib/fields";
import { STEPS } from "@/lib/steps";
import { isIndexedDbAvailable } from "@/client/local-db";
import { Logo } from "@/components/brand/logo";
import { ThemeToggle } from "@/components/brand/theme-toggle";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { StatusBar } from "@/components/sync/status-bar";
import { ConflictCard } from "@/components/sync/conflict-card";
import { ResumeCard } from "@/components/sync/resume-card";
import { ActivityDrawer } from "@/components/sync/activity-drawer";
import { Stepper } from "./stepper";
import { StepPersonal } from "./step-personal";
import { StepWork } from "./step-work";
import { StepLoan } from "./step-loan";
import { StepDocuments } from "./step-documents";
import { StepReview } from "./step-review";

export function ApplyWorkspace({ ctx }: { ctx: AuthGuardContext }) {
  const searchParams = useSearchParams();
  const appId = searchParams.get("a");
  const isOnline = !ctx.isOfflineFallback;

  const db = useLocalDb(ctx.userId);
  const { loading, error, application } = useBootstrapApplication(
    db,
    appId,
    isOnline
  );
  const sync = useSyncEngine(db, appId);
  const fields = useApplicationFields(db, appId);
  const effectiveOnline = isOnline && !sync.simulatedOffline;
  const permissions = usePermissions(
    db,
    appId,
    application?.status ?? "draft",
    effectiveOnline
  );
  const conflictFields = Object.values(fields).filter((f) =>
    Boolean(f.conflict)
  );

  const [step, setStep] = useState<StepNumber>(1);
  const [compareOpen, setCompareOpen] = useState(false);
  const [restoreNotice, setRestoreNotice] = useState<string | null>(null);
  const [resumeDismissed, setResumeDismissed] = useState(false);
  const [ownSnapUpdatedAt, setOwnSnapUpdatedAt] = useState<number>(0);
  const restoredForAppRef = useRef<string | null>(null);
  const permissionsRef = useRef(permissions);
  useEffect(() => {
    permissionsRef.current = permissions;
  }, [permissions]);

  // Restore local UI snapshot automatically on load
  useEffect(() => {
    if (!db || !appId || loading) return;
    if (restoredForAppRef.current === appId) return;

    let cancelled = false;
    async function restore() {
      if (!db || !appId) return;
      const snap = await getOwnSnapshot(db, appId);
      if (cancelled) return;
      restoredForAppRef.current = appId;
      if (!snap) return;

      setOwnSnapUpdatedAt(snap.updatedAt);
      const currentPerms = permissionsRef.current;
      const unlocked = currentPerms.unlockedSteps;
      let targetStep = snap.step;
      if (!unlocked.includes(targetStep)) {
        const nearest = unlocked[unlocked.length - 1] ?? 1;
        setRestoreNotice(
          `Step ${targetStep} is currently locked (${currentPerms.locks[targetStep] ?? "requirements incomplete"}). Moved to Step ${nearest}.`
        );
        targetStep = nearest;
      }

      setStep(targetStep);
      setCompareOpen(Boolean(snap.openPanels?.compareTenures));
      restoreScrollAndFocus({ ...snap, step: targetStep });
    }

    void restore();
    return () => {
      cancelled = true;
    };
  }, [db, appId, loading]);

  // Capture focus and scroll debounced 300ms
  useEffect(() => {
    if (!db || !appId) return;

    function handleFocusIn(e: FocusEvent) {
      if (!db || !appId) return;
      const target = e.target;
      if (target instanceof HTMLElement) {
        const fieldId = target.getAttribute("data-field-id");
        if (fieldId) {
          saveSnapshotDebounced(db, appId, {
            step,
            focusedFieldId: fieldId,
          });
        }
      }
    }

    function handleScroll() {
      if (!db || !appId) return;
      saveSnapshotDebounced(db, appId, {
        step,
        scrollByStep: { [String(step)]: Math.round(window.scrollY) },
      });
    }

    document.addEventListener("focusin", handleFocusIn);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      document.removeEventListener("focusin", handleFocusIn);
      window.removeEventListener("scroll", handleScroll);
    };
  }, [db, appId, step]);

  function handleSelectStep(nextStep: StepNumber) {
    setStep(nextStep);
    setRestoreNotice(null);
    if (db && appId) {
      void saveSnapshotNow(db, appId, {
        step: nextStep,
        focusedFieldId: null,
      });
    }
  }

  function handleToggleCompare(open: boolean) {
    setCompareOpen(open);
    if (db && appId) {
      void saveSnapshotNow(db, appId, {
        openPanels: { compareTenures: open },
      });
    }
  }

  if (typeof window !== "undefined" && !isIndexedDbAvailable()) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center bg-cloud-50 px-6 text-center">
        <Card className="w-full max-w-md bg-cloud-100 p-6">
          <h1 className="text-lg font-semibold text-charcoal-900">
            Local storage unavailable
          </h1>
          <p className="mt-1.5 text-sm text-charcoal-600">
            Credora requires browser IndexedDB to save and sync your loan
            application offline. Please enable site storage or exit private
            browsing mode.
          </p>
          <Link href="/dashboard" className="mt-5 inline-block">
            <Button variant="outline">Back to dashboard</Button>
          </Link>
        </Card>
      </main>
    );
  }

  if (!appId) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center bg-cloud-50 px-6 text-center">
        <Card className="w-full max-w-md bg-cloud-100 p-6">
          <h1 className="text-lg font-semibold text-charcoal-900">
            No application selected
          </h1>
          <p className="mt-1.5 text-sm text-charcoal-600">
            Choose an existing application or start a new one from your
            dashboard.
          </p>
          <Link href="/dashboard" className="mt-5 inline-block">
            <Button>Back to dashboard</Button>
          </Link>
        </Card>
      </main>
    );
  }

  if (loading && !application) {
    return (
      <div className="mx-auto max-w-4xl space-y-6 px-6 py-10">
        <Skeleton className="h-10 w-48" />
        <Skeleton className="h-16 w-full rounded-xl" />
        <Skeleton className="h-96 w-full rounded-xl" />
      </div>
    );
  }

  if (error && !application) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center bg-cloud-50 px-6 text-center">
        <Card className="w-full max-w-md bg-cloud-100 p-6">
          <h1 className="text-lg font-semibold text-charcoal-900">
            Unable to open application
          </h1>
          <p className="mt-1.5 text-sm text-charcoal-600">{error}</p>
          <Link href="/dashboard" className="mt-5 inline-block">
            <Button variant="outline">Back to dashboard</Button>
          </Link>
        </Card>
      </main>
    );
  }

  const currentMeta = STEPS.find((s) => s.step === step) ?? STEPS[0];
  const readOnly = application?.status === "submitted";

  const latestOther =
    sync.otherSnapshots.length > 0
      ? [...sync.otherSnapshots].sort(
          (a, b) =>
            new Date(b.lastSeenAt).getTime() - new Date(a.lastSeenAt).getTime()
        )[0]
      : null;

  const showResumeCard =
    !resumeDismissed &&
    latestOther !== null &&
    (ownSnapUpdatedAt === 0 ||
      new Date(latestOther.lastSeenAt).getTime() > ownSnapUpdatedAt);

  const scenariosVal = fields["scratch.scenarios"]?.value;
  const scenarioCount = Array.isArray(scenariosVal) ? scenariosVal.length : 0;

  function handleResumeFromOther() {
    if (!latestOther || !db || !appId) return;
    const rawStep = Number(latestOther.snapshot?.step ?? 1) as StepNumber;
    const unlocked = permissions.unlockedSteps;
    let targetStep = rawStep;
    if (!unlocked.includes(targetStep)) {
      const nearest = unlocked[unlocked.length - 1] ?? 1;
      setRestoreNotice(
        `Step ${targetStep} is currently locked (${permissions.locks[targetStep] ?? "requirements incomplete"}). Moved to Step ${nearest}.`
      );
      targetStep = nearest;
    }

    const openPanels = (latestOther.snapshot?.openPanels ?? {}) as Record<
      string,
      boolean
    >;
    const scrollByStep = (latestOther.snapshot?.scrollByStep ?? {}) as Record<
      string,
      number
    >;
    const focusedFieldId =
      typeof latestOther.snapshot?.focusedFieldId === "string"
        ? latestOther.snapshot.focusedFieldId
        : null;

    setStep(targetStep);
    setCompareOpen(Boolean(openPanels.compareTenures));
    setResumeDismissed(true);

    void saveSnapshotNow(db, appId, {
      step: targetStep,
      scrollByStep,
      focusedFieldId,
      openPanels,
    });

    restoreScrollAndFocus({
      appId,
      deviceId: sync.deviceId,
      deviceName: sync.deviceName,
      step: targetStep,
      scrollByStep,
      focusedFieldId,
      openPanels,
      activityOpen: false,
      pendingCount: sync.pendingCount,
      updatedAt: Date.now(),
    });
  }

  return (
    <div className="min-h-screen bg-cloud-50 text-charcoal-900">
      <header className="border-b border-cloud-200 bg-cloud-50">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-4">
            <Logo href="/dashboard" size="sm" />
            <span className="hidden font-mono text-xs text-charcoal-600 sm:inline">
              {application?.referenceNo ?? `DRAFT-${appId.slice(0, 8)}`}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <ActivityDrawer appId={appId} />
            <Link href="/dashboard">
              <Button
                variant="outline"
                size="sm"
                className="border-cloud-200 bg-cloud-100"
              >
                <ArrowLeft className="mr-1.5 h-3.5 w-3.5" />
                Dashboard
              </Button>
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-4xl space-y-6 px-4 py-8 sm:px-6">
        {showResumeCard && latestOther ? (
          <ResumeCard
            otherSnapshot={latestOther}
            scenarioCount={scenarioCount}
            onResume={handleResumeFromOther}
            onStartStep1={() => {
              handleSelectStep(1);
              setResumeDismissed(true);
            }}
          />
        ) : null}
        <StatusBar
          syncState={sync.syncState}
          simulatedOffline={sync.simulatedOffline}
          pendingCount={sync.pendingCount}
          conflictCount={sync.conflictCount}
          lastSyncAt={sync.lastSyncAt}
          deviceId={sync.deviceId}
          deviceName={sync.deviceName}
          devices={sync.devices}
          onToggleSimulatedOffline={sync.setSimulatedOffline}
          onSyncNow={() => void sync.syncNow()}
          onRenameDevice={sync.renameDevice}
        />

        {!effectiveOnline ? (
          <div className="flex items-center gap-2.5 rounded-xl border border-orange-500/30 bg-orange-100/50 px-4 py-3 text-xs text-charcoal-900">
            <WifiOff className="h-4 w-4 shrink-0 text-orange-500" />
            <span>
              <strong>Offline</strong>, your work is saved on this device.
              Changes will sync automatically when you reconnect.
            </span>
          </div>
        ) : null}

        {sync.syncState === "session_expired" ? (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-orange-500/40 bg-orange-100/60 px-4 py-3 text-xs text-charcoal-900">
            <div className="flex items-center gap-2.5">
              <AlertTriangle className="h-4 w-4 shrink-0 text-orange-500" />
              <span>
                Session expired. Sign in again to sync {sync.pendingCount}{" "}
                {sync.pendingCount === 1 ? "change" : "changes"}.
              </span>
            </div>
            <Link href="/sign-in">
              <Button
                size="xs"
                className="bg-charcoal-900 text-cloud-50 hover:bg-charcoal-800"
              >
                Sign in again
              </Button>
            </Link>
          </div>
        ) : null}

        <ConflictCard
          conflicts={conflictFields}
          onResolve={sync.resolveFieldConflict}
        />

        <Stepper
          currentStep={step}
          permissions={permissions}
          onSelectStep={handleSelectStep}
        />

        {restoreNotice ? (
          <div className="flex items-start gap-2.5 rounded-xl border border-orange-500/30 bg-orange-100/40 px-4 py-3 text-xs text-charcoal-900">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-orange-500" />
            <span>{restoreNotice}</span>
          </div>
        ) : null}

        <Card className="border-cloud-200 bg-cloud-100">
          <CardContent className="space-y-6 p-6">
            <div>
              <p className="font-mono text-xs uppercase tracking-wider text-orange-500">
                Step {currentMeta.step} of 5
              </p>
              <h1 className="mt-1 text-2xl font-semibold tracking-[-0.03em] text-charcoal-900">
                {currentMeta.title}
              </h1>
              <p className="mt-1 text-sm text-charcoal-600">
                {currentMeta.description}
              </p>
            </div>

            {step === 1 ? (
              <StepPersonal
                db={db}
                appId={appId}
                readOnly={readOnly}
                fields={fields}
              />
            ) : null}
            {step === 2 ? (
              <StepWork
                db={db}
                appId={appId}
                readOnly={readOnly}
                fields={fields}
              />
            ) : null}
            {step === 3 ? (
              <StepLoan
                db={db}
                appId={appId}
                readOnly={readOnly}
                fields={fields}
                compareOpen={compareOpen}
                onToggleCompare={handleToggleCompare}
              />
            ) : null}
            {step === 4 ? (
              <StepDocuments
                db={db}
                appId={appId}
                isOnline={effectiveOnline}
                lockedReason={permissions.locks[4]}
                readOnly={readOnly}
              />
            ) : null}
            {step === 5 ? (
              <StepReview
                db={db}
                appId={appId}
                application={application}
                fields={fields}
                permissions={permissions}
                isOnline={effectiveOnline}
                onSyncBeforeSubmit={() => sync.syncNow()}
                lockedReason={permissions.locks[5]}
                readOnly={readOnly}
              />
            ) : null}

            <div className="flex items-center justify-between border-t border-cloud-200 pt-4">
              <Button
                type="button"
                variant="outline"
                disabled={step === 1}
                onClick={() =>
                  handleSelectStep(Math.max(1, step - 1) as StepNumber)
                }
                className="border-cloud-200 bg-cloud-50"
              >
                <ArrowLeft className="mr-1.5 h-4 w-4" />
                Previous
              </Button>

              {step < 5 ? (
                <Button
                  type="button"
                  onClick={() =>
                    handleSelectStep(Math.min(5, step + 1) as StepNumber)
                  }
                  className="bg-charcoal-900 text-cloud-50 hover:bg-charcoal-800"
                >
                  Next step
                  <ArrowRight className="ml-1.5 h-4 w-4" />
                </Button>
              ) : null}
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
