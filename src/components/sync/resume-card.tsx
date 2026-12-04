"use client";

import { useEffect, useState } from "react";
import { ArrowRight, Laptop, RotateCcw } from "lucide-react";
import type { OtherDeviceSnapshot } from "@/client/engine";
import { getFieldLabel } from "@/lib/fields";
import { STEPS } from "@/lib/steps";
import { Button } from "@/components/ui/button";

interface ResumeCardProps {
  otherSnapshot: OtherDeviceSnapshot;
  scenarioCount: number;
  onResume: () => void;
  onStartStep1?: () => void;
}

export function formatRelativeTime(
  isoOrMs: string | number,
  nowMs: number = Date.now()
): string {
  const ts =
    typeof isoOrMs === "number" ? isoOrMs : new Date(isoOrMs).getTime();
  const diffSec = Math.max(0, Math.floor((nowMs - ts) / 1000));
  if (diffSec < 10) return "just now";
  if (diffSec < 60) return `${diffSec}s ago`;
  const mins = Math.floor(diffSec / 60);
  if (mins < 60) return `${mins} min ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs} hr ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}

export function ResumeCard({
  otherSnapshot,
  scenarioCount,
  onResume,
  onStartStep1,
}: ResumeCardProps) {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 15_000);
    return () => clearInterval(id);
  }, []);

  const stepNum = Number(otherSnapshot.snapshot?.step ?? 1);
  const stepMeta = STEPS.find((s) => s.step === stepNum) ?? STEPS[0];
  const focusedFieldId =
    typeof otherSnapshot.snapshot?.focusedFieldId === "string"
      ? otherSnapshot.snapshot.focusedFieldId
      : null;
  const focusedLabel = focusedFieldId ? getFieldLabel(focusedFieldId) : null;
  const relTime = formatRelativeTime(otherSnapshot.lastSeenAt, now);
  const isOffline =
    now - new Date(otherSnapshot.lastSeenAt).getTime() > 30_000;

  return (
    <section
      data-testid="resume-card"
      className="rounded-xl border border-orange-500/40 bg-orange-100/40 p-5"
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-xs font-medium text-orange-500">
            <Laptop className="h-3.5 w-3.5" />
            <span>Continue where you left off</span>
          </div>

          <p className="text-sm font-medium text-charcoal-900">
            Step {stepMeta.step} of 5, {stepMeta.shortTitle}
            {focusedLabel ? `, editing ${focusedLabel}` : ""}.{" "}
            <span className="font-mono text-xs text-charcoal-600">
              {otherSnapshot.deviceName}, {relTime}
              {scenarioCount > 0
                ? ` · ${scenarioCount} saved ${scenarioCount === 1 ? "scenario" : "scenarios"}`
                : ""}
            </span>
          </p>

          <p className="text-xs text-charcoal-600">
            {isOffline
              ? `${otherSnapshot.deviceName} was last seen ${relTime} and may have unsynced changes; they will merge when it reconnects.`
              : `${otherSnapshot.deviceName} is online now.`}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {onStartStep1 ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onStartStep1}
              className="border-cloud-200 bg-cloud-50 text-charcoal-900"
            >
              <RotateCcw className="mr-1.5 h-3.5 w-3.5" />
              Start from step 1
            </Button>
          ) : null}
          <Button
            type="button"
            size="sm"
            onClick={onResume}
            className="bg-charcoal-900 text-cloud-50 hover:bg-charcoal-800"
          >
            Resume
            <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
          </Button>
        </div>
      </div>
    </section>
  );
}
