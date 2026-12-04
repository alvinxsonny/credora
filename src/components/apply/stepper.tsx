"use client";

import { Lock, Check } from "lucide-react";
import { cn } from "cn";
import { STEPS } from "@/lib/steps";
import type { StepNumber } from "@/lib/fields";
import type { PermissionsResult } from "@/lib/permissions";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface StepperProps {
  currentStep: StepNumber;
  permissions: PermissionsResult;
  onSelectStep: (step: StepNumber) => void;
}

export function Stepper({
  currentStep,
  permissions,
  onSelectStep,
}: StepperProps) {
  return (
    <nav aria-label="Application steps" className="w-full">
      <ol className="grid grid-cols-2 gap-2 sm:grid-cols-5">
        {STEPS.map((item) => {
          const isUnlocked = permissions.unlockedSteps.includes(item.step);
          const lockReason = permissions.locks[item.step];
          const isCurrent = currentStep === item.step;
          const isPast = item.step < currentStep && isUnlocked;

          const button = (
            <button
              type="button"
              onClick={() => onSelectStep(item.step)}
              aria-current={isCurrent ? "step" : undefined}
              className={cn(
                "flex w-full items-center justify-between gap-2 rounded-xl border px-3 py-2.5 text-left transition-colors outline-none focus-visible:ring-2 focus-visible:ring-orange-500/40",
                isCurrent
                  ? "border-orange-500 bg-orange-100/50 text-charcoal-900"
                  : isUnlocked
                    ? "border-cloud-200 bg-cloud-100 text-charcoal-900 hover:border-charcoal-600/40"
                    : "border-cloud-200 bg-cloud-50 text-charcoal-600 opacity-75"
              )}
            >
              <div className="min-w-0">
                <p className="font-mono text-[10px] uppercase tracking-wider text-charcoal-600">
                  Step {item.step}
                </p>
                <p className="truncate text-xs font-medium text-charcoal-900">
                  {item.shortTitle}
                </p>
              </div>
              <span
                className={cn(
                  "flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px]",
                  isCurrent
                    ? "bg-orange-500 text-white"
                    : !isUnlocked
                      ? "bg-cloud-200 text-charcoal-600"
                      : isPast
                        ? "bg-charcoal-900 text-cloud-50"
                        : "bg-cloud-200 text-charcoal-600"
                )}
              >
                {!isUnlocked ? (
                  <Lock className="h-3 w-3" />
                ) : isPast ? (
                  <Check className="h-3 w-3" />
                ) : (
                  item.step
                )}
              </span>
            </button>
          );

          return (
            <li key={item.step}>
              {lockReason ? (
                <Tooltip>
                  <TooltipTrigger render={button} />
                  <TooltipContent>{lockReason}</TooltipContent>
                </Tooltip>
              ) : (
                button
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
