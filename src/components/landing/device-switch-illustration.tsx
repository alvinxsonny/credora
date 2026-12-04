"use client";

import { motion } from "framer-motion";
import { Laptop, Smartphone, RefreshCw, ArrowRight } from "lucide-react";

export function DeviceSwitchIllustration() {
  return (
    <section className="px-4 py-16 sm:px-6 sm:py-24">
      <div className="mx-auto max-w-6xl">
        <div className="mx-auto max-w-2xl text-center">
          <p className="font-mono text-xs uppercase tracking-wider text-orange-500">
            Cross-device continuity
          </p>
          <h2 className="mt-2 text-2xl font-semibold tracking-[-0.03em] text-charcoal-900 sm:text-3xl">
            Finish it anywhere
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-charcoal-600 sm:text-base">
            Every keystroke, active field, scroll offset, and saved calculator
            scenario syncs in the background so your second device opens right
            where the first stopped.
          </p>
        </div>

        <div className="mt-12 grid items-stretch gap-4 lg:grid-cols-[1fr_auto_1fr] lg:gap-0">
          {/* Left stage: Laptop */}
          <div className="flex flex-col justify-between rounded-2xl border border-cloud-200 bg-cloud-100 p-5 sm:p-6">
            <div className="flex items-center justify-between border-b border-cloud-200 pb-3.5">
              <div className="flex items-center gap-2 text-xs font-medium text-charcoal-900">
                <span className="flex h-6 w-6 items-center justify-center rounded-md border border-cloud-200 bg-cloud-50">
                  <Laptop className="h-3.5 w-3.5 text-charcoal-600" />
                </span>
                <span>Chrome on MacBook</span>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-cloud-200 bg-cloud-50 px-2.5 py-0.5 font-mono text-[11px] text-charcoal-600">
                <span className="h-1.5 w-1.5 rounded-full bg-orange-500" />
                Synced 2s ago
              </span>
            </div>

            <div className="mt-4 flex-1 space-y-3 rounded-xl border border-cloud-200 bg-cloud-50 p-4">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-charcoal-900">
                  Step 3 of 5 · Loan details
                </span>
                <span className="font-mono text-[11px] text-charcoal-600">
                  2 saved scenarios
                </span>
              </div>

              <div className="rounded-lg border border-orange-500 bg-cloud-50 p-3 ring-2 ring-orange-500/15">
                <div className="flex items-center justify-between">
                  <p className="text-[11px] font-medium text-charcoal-600">
                    Loan amount (focused)
                  </p>
                  <span className="font-mono text-[10px] text-orange-500">
                    rev 14
                  </span>
                </div>
                <p className="mt-1 font-mono text-lg font-semibold tabular-nums text-charcoal-900">
                  ₹6,50,000
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2.5 font-mono text-xs">
                <div className="rounded-lg border border-cloud-200 bg-cloud-100 px-3 py-2 text-charcoal-600">
                  24 mo · ₹30,451/mo
                </div>
                <div className="rounded-lg border border-cloud-200 bg-cloud-100 px-3 py-2 text-charcoal-600">
                  36 mo · ₹21,430/mo
                </div>
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between font-mono text-[11px] text-charcoal-600">
              <span>Device A · Origin</span>
              <span>0 changes waiting</span>
            </div>
          </div>

          {/* Center sync connector */}
          <div className="flex flex-row items-center justify-center gap-2 py-1 lg:flex-col lg:px-5 lg:py-0">
            <div className="h-px flex-1 bg-cloud-200 lg:h-16 lg:w-px lg:flex-none" />
            <div className="flex flex-col items-center gap-1.5">
              <motion.div
                animate={{ opacity: [0.6, 1, 0.6] }}
                transition={{ duration: 2.2, repeat: Infinity }}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-orange-500/40 bg-orange-100 text-orange-500"
              >
                <RefreshCw className="h-4 w-4" />
              </motion.div>
              <span className="rounded-full border border-cloud-200 bg-cloud-100 px-2 py-0.5 font-mono text-[10px] text-charcoal-600">
                seq #14
              </span>
            </div>
            <div className="h-px flex-1 bg-cloud-200 lg:h-16 lg:w-px lg:flex-none" />
          </div>

          {/* Right stage: Phone / Second device */}
          <div className="flex flex-col justify-between rounded-2xl border border-cloud-200 bg-cloud-100 p-5 sm:p-6">
            <div className="flex items-center justify-between border-b border-cloud-200 pb-3.5">
              <div className="flex items-center gap-2 text-xs font-medium text-charcoal-900">
                <span className="flex h-6 w-6 items-center justify-center rounded-md border border-cloud-200 bg-cloud-50">
                  <Smartphone className="h-3.5 w-3.5 text-orange-500" />
                </span>
                <span>Safari on iPhone</span>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-orange-500/30 bg-orange-100 px-2.5 py-0.5 font-mono text-[11px] text-charcoal-900">
                <span className="h-1.5 w-1.5 rounded-full bg-orange-500" />
                Resumed
              </span>
            </div>

            <div className="mt-4 flex-1 space-y-3 rounded-xl border border-cloud-200 bg-cloud-50 p-4">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-orange-500">
                  Continue where you left off
                </span>
                <span className="font-mono text-[11px] text-charcoal-600">
                  just now
                </span>
              </div>

              <p className="text-xs leading-relaxed text-charcoal-600">
                Step 3 of 5, Loan details, editing{" "}
                <span className="font-medium text-charcoal-900">
                  Loan amount
                </span>
                . Chrome on MacBook · 2 saved scenarios.
              </p>

              <div className="flex items-center justify-between rounded-lg border border-cloud-200 bg-cloud-100 px-3 py-2">
                <span className="text-[11px] text-charcoal-600">
                  Restored value
                </span>
                <span className="font-mono text-sm font-semibold tabular-nums text-charcoal-900">
                  ₹6,50,000
                </span>
              </div>

              <div className="flex items-center justify-center gap-1.5 rounded-lg bg-charcoal-900 px-3 py-2 text-xs font-medium text-cloud-50">
                <span>Resume exact screen</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between font-mono text-[11px] text-charcoal-600">
              <span>Device B · Target</span>
              <span>Focus + scroll restored</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
