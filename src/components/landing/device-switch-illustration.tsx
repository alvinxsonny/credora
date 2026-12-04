"use client";

import { motion } from "framer-motion";
import { Laptop, Smartphone, CheckCircle2 } from "lucide-react";

export function DeviceSwitchIllustration() {
  return (
    <section className="border-b border-cloud-200 px-4 py-16 sm:px-6 sm:py-20">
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

        <div className="mt-12 grid items-center gap-6 lg:grid-cols-[1.35fr_auto_1fr]">
          {/* Laptop frame */}
          <div className="rounded-xl border border-cloud-200 bg-cloud-100 p-4 sm:p-5">
            <div className="flex items-center justify-between border-b border-cloud-200 pb-3">
              <div className="flex items-center gap-2 text-xs font-medium text-charcoal-900">
                <Laptop className="h-4 w-4 text-charcoal-600" />
                <span>Chrome on MacBook</span>
              </div>
              <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-charcoal-600">
                <span className="h-1.5 w-1.5 rounded-full bg-orange-500" />
                Synced 2s ago
              </span>
            </div>

            <div className="mt-4 space-y-3 rounded-lg border border-cloud-200 bg-cloud-50 p-4">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-charcoal-900">
                  Step 3 of 5 · Loan details
                </span>
                <span className="font-mono text-charcoal-600">
                  2 saved scenarios
                </span>
              </div>
              <div className="rounded-lg border border-orange-500 bg-cloud-50 p-3 ring-2 ring-orange-500/15">
                <p className="text-[11px] font-medium text-charcoal-600">
                  Loan amount (focused)
                </p>
                <p className="mt-1 font-mono text-lg font-semibold tabular-nums text-charcoal-900">
                  ₹6,50,000
                </p>
              </div>
              <div className="grid grid-cols-2 gap-2 font-mono text-xs">
                <div className="rounded-lg border border-cloud-200 bg-cloud-100 px-3 py-2 text-charcoal-600">
                  24 mo · ₹30,451/mo
                </div>
                <div className="rounded-lg border border-cloud-200 bg-cloud-100 px-3 py-2 text-charcoal-600">
                  36 mo · ₹21,430/mo
                </div>
              </div>
            </div>
          </div>

          {/* Sync bridge */}
          <div className="flex flex-col items-center justify-center gap-2 py-2">
            <motion.div
              animate={{ opacity: [0.4, 1, 0.4] }}
              transition={{ duration: 2.2, repeat: Infinity }}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-orange-500/30 bg-orange-100 text-orange-500"
            >
              <CheckCircle2 className="h-4 w-4" />
            </motion.div>
            <span className="font-mono text-[11px] text-charcoal-600">
              seq #14
            </span>
          </div>

          {/* Phone frame */}
          <div className="mx-auto w-full max-w-xs rounded-xl border border-cloud-200 bg-charcoal-900 p-4 text-white">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center gap-2 text-xs font-medium">
                <Smartphone className="h-4 w-4 text-orange-400" />
                <span>Safari on iPhone</span>
              </div>
              <span className="font-mono text-[11px] text-white/60">
                Resumed
              </span>
            </div>

            <div className="mt-4 space-y-3 rounded-lg border border-white/10 bg-charcoal-800 p-3.5">
              <p className="text-xs font-medium text-orange-400">
                Continue where you left off
              </p>
              <p className="text-xs leading-relaxed text-white/80">
                Step 3 of 5, Loan details, editing Loan amount. Chrome on
                MacBook, 2s ago. 2 saved scenarios.
              </p>
              <div className="rounded-md bg-orange-500 px-3 py-1.5 text-center text-xs font-medium text-white">
                Resume exact screen
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
