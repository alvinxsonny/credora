"use client";

import { motion } from "framer-motion";
import { RefreshCw, ArrowRight, Wifi } from "lucide-react";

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

        <div className="mt-12 grid items-center gap-8 lg:grid-cols-[1.2fr_auto_0.85fr] lg:gap-4">
          {/* Left: Laptop / MacBook hardware graphic */}
          <div className="mx-auto w-full max-w-xl">
            {/* Lid + Bezel */}
            <div className="rounded-t-2xl border-2 border-[#2A2A2E] bg-[#141416] p-2.5 pb-3 shadow-lg">
              {/* Camera dot */}
              <div className="mb-2 flex justify-center">
                <span className="h-1.5 w-1.5 rounded-full bg-[#3A3A40]" />
              </div>

              {/* Laptop Screen */}
              <div className="rounded-lg border border-cloud-200 bg-cloud-50 p-4 sm:p-5">
                {/* Browser bar */}
                <div className="flex items-center justify-between border-b border-cloud-200 pb-3">
                  <div className="flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-cloud-200" />
                    <span className="h-2 w-2 rounded-full bg-cloud-200" />
                    <span className="h-2 w-2 rounded-full bg-cloud-200" />
                    <span className="ml-2 font-mono text-[11px] text-charcoal-600">
                      credora.alvinxlabs.xyz/apply
                    </span>
                  </div>
                  <span className="inline-flex items-center gap-1 font-mono text-[10px] text-charcoal-600">
                    <Wifi className="h-3 w-3 text-orange-500" />
                    Synced 2s ago
                  </span>
                </div>

                {/* Screen content */}
                <div className="mt-4 space-y-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-charcoal-900">
                      Step 3 of 5 · Loan details
                    </span>
                    <span className="font-mono text-[11px] text-charcoal-600">
                      2 saved scenarios
                    </span>
                  </div>

                  <div className="rounded-xl border border-orange-500 bg-cloud-50 p-3 ring-2 ring-orange-500/15">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-medium text-charcoal-600">
                        Loan amount (focused)
                      </span>
                      <span className="font-mono text-[10px] text-orange-500">
                        rev 14
                      </span>
                    </div>
                    <div className="mt-1 flex items-center justify-between">
                      <span className="font-mono text-lg font-semibold tabular-nums text-charcoal-900">
                        ₹6,50,000
                      </span>
                      <span className="h-4 w-0.5 animate-pulse bg-orange-500" />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5 font-mono text-[11px]">
                    <div className="rounded-lg border border-cloud-200 bg-cloud-100 px-3 py-2 text-charcoal-600">
                      24 mo · ₹30,451/mo
                    </div>
                    <div className="rounded-lg border border-cloud-200 bg-cloud-100 px-3 py-2 text-charcoal-600">
                      36 mo · ₹21,430/mo
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Laptop Base / Hinge */}
            <div className="relative mx-[-3%] h-3.5 rounded-b-xl border-x border-b border-[#2A2A2E]/40 bg-gradient-to-b from-[#D4D4D8] to-[#A1A1AA] shadow-md dark:from-[#3A3A42] dark:to-[#222226]">
              <div className="mx-auto h-1.5 w-16 rounded-b-md bg-[#A1A1AA] dark:bg-[#18181B]" />
            </div>
            <p className="mt-3 text-center font-mono text-[11px] text-charcoal-600">
              MacBook · Chrome
            </p>
          </div>

          {/* Center: Sync bridge */}
          <div className="flex flex-row items-center justify-center gap-2 lg:flex-col lg:px-2">
            <div className="h-px flex-1 border-t border-dashed border-orange-500/40 lg:h-12 lg:w-px lg:flex-none lg:border-l lg:border-t-0" />
            <div className="flex flex-col items-center gap-1.5">
              <motion.div
                animate={{ scale: [1, 1.06, 1] }}
                transition={{ duration: 2.4, repeat: Infinity }}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-orange-500/40 bg-orange-100 text-orange-500 shadow-sm"
              >
                <RefreshCw className="h-4 w-4" />
              </motion.div>
              <span className="rounded-full border border-cloud-200 bg-cloud-100 px-2.5 py-0.5 font-mono text-[10px] font-medium text-charcoal-600">
                seq #14
              </span>
            </div>
            <div className="h-px flex-1 border-t border-dashed border-orange-500/40 lg:h-12 lg:w-px lg:flex-none lg:border-l lg:border-t-0" />
          </div>

          {/* Right: iPhone hardware graphic */}
          <div className="mx-auto w-full max-w-[270px]">
            <div className="rounded-[2.25rem] border-[5px] border-[#2A2A2E] bg-[#141416] p-2 shadow-xl">
              {/* iPhone Screen */}
              <div className="overflow-hidden rounded-[1.7rem] border border-cloud-200 bg-cloud-50 px-3.5 pb-3 pt-2.5">
                {/* Dynamic Island */}
                <div className="mx-auto mb-3 h-3.5 w-16 rounded-full bg-[#141416]" />

                {/* Status row */}
                <div className="flex items-center justify-between border-b border-cloud-200 pb-2 text-[10px]">
                  <span className="font-mono text-charcoal-600">credora</span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-orange-100 px-2 py-0.5 font-mono text-[10px] font-medium text-orange-500">
                    Resumed
                  </span>
                </div>

                {/* Resume card inside iPhone */}
                <div className="mt-3 space-y-2.5">
                  <div className="rounded-xl border border-orange-500/40 bg-orange-100/40 p-2.5">
                    <p className="text-[11px] font-semibold text-orange-500">
                      Continue where you left off
                    </p>
                    <p className="mt-1 text-[11px] leading-snug text-charcoal-600">
                      Step 3 of 5, Loan details, editing{" "}
                      <span className="font-medium text-charcoal-900">
                        Loan amount
                      </span>
                      .
                    </p>
                  </div>

                  <div className="rounded-xl border border-cloud-200 bg-cloud-100 p-2.5">
                    <span className="block text-[10px] text-charcoal-600">
                      Loan amount
                    </span>
                    <span className="mt-0.5 block font-mono text-base font-semibold tabular-nums text-charcoal-900">
                      ₹6,50,000
                    </span>
                  </div>

                  <div className="flex items-center justify-center gap-1.5 rounded-lg bg-charcoal-900 px-3 py-2 text-[11px] font-medium text-cloud-50">
                    <span>Resume exact screen</span>
                    <ArrowRight className="h-3 w-3" />
                  </div>
                </div>

                {/* Home indicator */}
                <div className="mx-auto mt-3.5 h-1 w-20 rounded-full bg-charcoal-900/20" />
              </div>
            </div>
            <p className="mt-3 text-center font-mono text-[11px] text-charcoal-600">
              iPhone · Safari
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
