"use client";

import { motion } from "framer-motion";
import { ArrowRight, Check, Lock, RefreshCw, Wifi } from "lucide-react";

export function DeviceSwitchIllustration() {
  return (
    <section className="overflow-hidden px-4 py-20 sm:px-6 sm:py-28">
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

        {/* Balanced 3D Stage */}
        <div
          className="mt-14 flex flex-col items-center justify-center gap-10 lg:flex-row lg:items-center lg:justify-center lg:gap-10"
          style={{ perspective: "1800px" }}
        >
          {/* ================= SLEEK 3D MACBOOK ================= */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.5 }}
            className="w-full max-w-[530px] shrink-0"
            style={{ transformStyle: "preserve-3d" }}
          >
            <div
              className="mx-auto w-full transition-transform duration-700 ease-out lg:[transform:rotateY(10deg)_rotateX(4deg)] lg:hover:[transform:rotateY(5deg)_rotateX(2deg)]"
              style={{ transformStyle: "preserve-3d" }}
            >
              {/* Razor-thin Display Lid */}
              <div className="relative rounded-t-xl border border-[#2C2C32] bg-[#18181B] p-1.5 shadow-[0_24px_48px_-16px_rgba(0,0,0,0.38)]">
                {/* Subtle camera notch */}
                <div className="absolute left-1/2 top-1.5 z-20 flex h-2.5 w-14 -translate-x-1/2 items-center justify-center rounded-b-md bg-[#18181B]">
                  <span className="h-1 w-1 rounded-full bg-[#3A3A42]" />
                </div>

                {/* Screen Glass + Credora App UI (16:10 tall proportions) */}
                <div className="relative flex min-h-[340px] flex-col justify-between overflow-hidden rounded-[7px] border border-cloud-200 bg-cloud-50">
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-tr from-transparent via-white/[0.02] to-white/[0.07]"
                  />

                  {/* Credora Workspace Header inside MacBook */}
                  <div className="flex items-center justify-between border-b border-cloud-200 bg-cloud-50 px-3.5 py-2">
                    <div className="flex items-center gap-1.5">
                      <span className="inline-flex h-4 w-4 items-center justify-center rounded bg-orange-500 text-white">
                        <ArrowRight className="h-2.5 w-2.5 stroke-[2.5]" />
                      </span>
                      <span className="text-xs font-semibold tracking-tight text-charcoal-900">
                        Credora
                      </span>
                      <span className="hidden font-mono text-[10px] text-charcoal-600 sm:inline">
                        DRAFT-4D67
                      </span>
                    </div>
                    <span className="inline-flex items-center gap-1 rounded-full border border-cloud-200 bg-cloud-100 px-2 py-0.5 font-mono text-[10px] text-charcoal-600">
                      <Wifi className="h-2.5 w-2.5 text-orange-500" />
                      Synced
                    </span>
                  </div>

                  {/* Stepper + Form */}
                  <div className="flex flex-1 flex-col justify-between p-5">
                    <div className="grid grid-cols-5 gap-1.5">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <div
                          key={s}
                          className={`flex h-6 items-center justify-center rounded border font-mono text-[10px] ${
                            s === 3
                              ? "border-orange-500 bg-orange-100/70 font-semibold text-charcoal-900"
                              : s < 3
                                ? "border-cloud-200 bg-charcoal-900 text-cloud-50"
                                : "border-cloud-200 bg-cloud-100 text-charcoal-600"
                          }`}
                        >
                          {s < 3 ? (
                            <Check className="h-2.5 w-2.5" />
                          ) : s > 3 ? (
                            <Lock className="h-2.5 w-2.5" />
                          ) : (
                            s
                          )}
                        </div>
                      ))}
                    </div>

                    <div className="my-4 space-y-3">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-charcoal-900">
                          Step 3 of 5 · Loan details
                        </span>
                        <span className="font-mono text-[10px] text-charcoal-600">
                          2 saved scenarios
                        </span>
                      </div>

                      <div className="rounded-lg border border-orange-500 bg-cloud-50 p-3.5 ring-2 ring-orange-500/15">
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
                        <div className="rounded-md border border-cloud-200 bg-cloud-100 px-3 py-2 text-charcoal-600">
                          24 mo · ₹30,451/mo
                        </div>
                        <div className="rounded-md border border-cloud-200 bg-cloud-100 px-3 py-2 text-charcoal-600">
                          36 mo · ₹21,430/mo
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between border-t border-cloud-200 pt-2.5 font-mono text-[10px] text-charcoal-600">
                      <span>Personal Loan · 11.5% p.a.</span>
                      <span>0 changes waiting</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Sleek Thin Unibody Base Lip */}
              <div className="relative mx-[-2.5%] h-2.5 rounded-b-lg border-x border-b border-[#9A9AA2]/40 bg-gradient-to-b from-[#E4E4E7] to-[#A1A1AA] shadow-md dark:border-[#3A3A42] dark:from-[#3A3A42] dark:to-[#222226]">
                <div className="mx-auto h-1 w-14 rounded-b bg-black/15 dark:bg-black/35" />
              </div>
            </div>
            <p className="mt-3 text-center font-mono text-[11px] text-charcoal-600">
              MacBook · Chrome
            </p>
          </motion.div>

          {/* ================= COMPACT SYNC CONNECTOR ================= */}
          <div className="flex shrink-0 flex-row items-center justify-center gap-2 lg:flex-col">
            <div className="h-px w-6 border-t border-dashed border-orange-500/50 lg:h-8 lg:w-px lg:border-l lg:border-t-0" />
            <div className="flex flex-col items-center gap-1">
              <motion.div
                animate={{ rotate: [0, 180, 360] }}
                transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
                className="flex h-8 w-8 items-center justify-center rounded-full border border-orange-500/40 bg-orange-100 text-orange-500"
              >
                <RefreshCw className="h-3.5 w-3.5" />
              </motion.div>
              <span className="rounded-full border border-cloud-200 bg-cloud-100 px-2 py-0.5 font-mono text-[10px] font-medium text-charcoal-600">
                seq #14
              </span>
            </div>
            <div className="h-px w-6 border-t border-dashed border-orange-500/50 lg:h-8 lg:w-px lg:border-l lg:border-t-0" />
          </div>

          {/* ================= SLEEK 3D IPHONE ================= */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.5, delay: 0.08 }}
            className="w-full max-w-[214px] shrink-0"
            style={{ transformStyle: "preserve-3d" }}
          >
            <div
              className="relative mx-auto transition-transform duration-700 ease-out lg:[transform:rotateY(-14deg)_rotateX(4deg)] lg:hover:[transform:rotateY(-7deg)_rotateX(2deg)]"
              style={{ transformStyle: "preserve-3d" }}
            >
              {/* Subtle side buttons */}
              <div
                aria-hidden="true"
                className="absolute -left-[2.5px] top-20 h-6 w-[2px] rounded-l bg-[#52525B]"
              />
              <div
                aria-hidden="true"
                className="absolute -left-[2.5px] top-28 h-8 w-[2px] rounded-l bg-[#52525B]"
              />
              <div
                aria-hidden="true"
                className="absolute -right-[2.5px] top-24 h-10 w-[2px] rounded-r bg-[#52525B]"
              />

              {/* Razor-thin Titanium Frame */}
              <div className="relative rounded-[2.1rem] border-[1.5px] border-[#3F3F46] bg-[#18181B] p-[4px] shadow-[16px_24px_48px_-14px_rgba(0,0,0,0.38)]">
                {/* Screen Glass */}
                <div className="relative flex min-h-[395px] flex-col justify-between overflow-hidden rounded-[1.85rem] bg-cloud-50 px-3 pb-2.5 pt-2">
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-tr from-transparent via-white/[0.02] to-white/[0.07]"
                  />

                  <div>
                    {/* Dynamic Island + Status */}
                    <div className="flex items-center justify-between text-[9px] font-medium text-charcoal-900">
                      <span className="font-mono">9:41</span>
                      <div className="h-3 w-12 rounded-full bg-[#18181B]" />
                      <span className="font-mono text-charcoal-600">5G</span>
                    </div>

                    {/* App Header */}
                    <div className="mt-3 flex items-center justify-between border-b border-cloud-200 pb-2">
                      <div className="flex items-center gap-1.5">
                        <span className="inline-flex h-3.5 w-3.5 items-center justify-center rounded bg-orange-500 text-white">
                          <ArrowRight className="h-2 w-2 stroke-[2.5]" />
                        </span>
                        <span className="text-[11px] font-semibold text-charcoal-900">
                          Credora
                        </span>
                      </div>
                      <span className="rounded-full bg-orange-100 px-1.5 py-0.5 font-mono text-[9px] font-medium text-orange-500">
                        Resumed
                      </span>
                    </div>

                    {/* Resume Card */}
                    <div className="mt-3 rounded-lg border border-orange-500/40 bg-orange-100/45 p-2.5">
                      <p className="text-[10px] font-semibold text-orange-500">
                        Continue where you left off
                      </p>
                      <p className="mt-0.5 text-[10px] leading-snug text-charcoal-600">
                        Step 3 of 5, Loan details, editing{" "}
                        <span className="font-medium text-charcoal-900">
                          Loan amount
                        </span>
                        .
                      </p>
                    </div>

                    {/* Restored active field */}
                    <div className="mt-2.5 rounded-lg border border-orange-500 bg-cloud-50 p-2.5 ring-2 ring-orange-500/15">
                      <span className="block text-[9px] text-charcoal-600">
                        Loan amount (focused)
                      </span>
                      <span className="mt-0.5 block font-mono text-sm font-semibold tabular-nums text-charcoal-900">
                        ₹6,50,000
                      </span>
                    </div>

                    <div className="mt-2 grid grid-cols-2 gap-1.5 font-mono text-[9px]">
                      <div className="rounded border border-cloud-200 bg-cloud-100 px-2 py-1.5 text-charcoal-600">
                        36 months
                      </div>
                      <div className="rounded border border-cloud-200 bg-cloud-100 px-2 py-1.5 text-orange-500">
                        ₹21,430/mo
                      </div>
                    </div>
                  </div>

                  {/* Bottom CTA + Home Indicator */}
                  <div className="mt-3">
                    <div className="flex items-center justify-center gap-1 rounded-lg bg-charcoal-900 px-2.5 py-2 text-[10px] font-medium text-cloud-50">
                      <span>Resume exact screen</span>
                      <ArrowRight className="h-3 w-3" />
                    </div>
                    <div className="mx-auto mt-2.5 h-1 w-16 rounded-full bg-charcoal-900/20" />
                  </div>
                </div>
              </div>
            </div>
            <p className="mt-3 text-center font-mono text-[11px] text-charcoal-600">
              iPhone · Safari
            </p>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
