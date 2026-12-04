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

        {/* 3D Stage */}
        <div
          className="mt-14 flex flex-col items-center justify-center gap-12 lg:flex-row lg:items-center lg:justify-between lg:gap-6"
          style={{ perspective: "1800px" }}
        >
          {/* ================= 3D ANGLED MACBOOK PRO ================= */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.5 }}
            className="w-full max-w-[540px] shrink-0"
            style={{ transformStyle: "preserve-3d" }}
          >
            <div
              className="mx-auto w-full transition-transform duration-700 ease-out lg:[transform:rotateY(12deg)_rotateX(5deg)] lg:hover:[transform:rotateY(6deg)_rotateX(3deg)]"
              style={{ transformStyle: "preserve-3d" }}
            >
              {/* Display Lid */}
              <div
                className="relative rounded-t-2xl border-[3px] border-[#2C2C32] bg-[#121215] p-2.5 pb-3 shadow-[0_30px_60px_-18px_rgba(0,0,0,0.45)]"
                style={{ transformStyle: "preserve-3d" }}
              >
                {/* MacBook Camera Notch */}
                <div className="absolute left-1/2 top-2 z-20 flex h-3.5 w-20 -translate-x-1/2 items-center justify-center rounded-b-lg bg-[#121215]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#27272D] ring-1 ring-white/10" />
                </div>

                {/* Screen Glass + Credora App UI */}
                <div className="relative overflow-hidden rounded-lg border border-cloud-200 bg-cloud-50">
                  {/* Subtle glass reflection */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-tr from-transparent via-white/[0.03] to-white/[0.09]"
                  />

                  {/* Credora Workspace Header inside MacBook */}
                  <div className="flex items-center justify-between border-b border-cloud-200 bg-cloud-50 px-4 py-2.5">
                    <div className="flex items-center gap-2">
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
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-cloud-200 bg-cloud-100 px-2 py-0.5 font-mono text-[10px] text-charcoal-600">
                      <Wifi className="h-2.5 w-2.5 text-orange-500" />
                      Synced · 0 waiting
                    </span>
                  </div>

                  {/* Stepper + Form */}
                  <div className="p-4 sm:p-5">
                    <div className="grid grid-cols-5 gap-1.5">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <div
                          key={s}
                          className={`flex h-6 items-center justify-center rounded-md border font-mono text-[10px] ${
                            s === 3
                              ? "border-orange-500 bg-orange-100/70 font-semibold text-charcoal-900"
                              : s < 3
                                ? "border-cloud-200 bg-charcoal-900 text-cloud-50"
                                : "border-cloud-200 bg-cloud-100 text-charcoal-600"
                          }`}
                        >
                          {s < 3 ? (
                            <Check className="h-3 w-3" />
                          ) : s > 3 ? (
                            <Lock className="h-2.5 w-2.5" />
                          ) : (
                            s
                          )}
                        </div>
                      ))}
                    </div>

                    <div className="mt-4 space-y-3">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-charcoal-900">
                          Step 3 of 5 · Loan details &amp; EMI
                        </span>
                        <span className="font-mono text-[10px] text-charcoal-600">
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
              </div>

              {/* 3D Angled Keyboard Deck */}
              <div
                className="relative mx-[-2%] h-14 origin-top rounded-b-2xl border-x border-b border-[#8E8E93]/40 bg-gradient-to-b from-[#D4D4D8] via-[#B4B4BC] to-[#8E8E93] px-8 pt-2 shadow-[0_24px_40px_-12px_rgba(0,0,0,0.35)] dark:border-[#3A3A42] dark:from-[#34343B] dark:via-[#26262C] dark:to-[#1A1A1E]"
                style={{
                  transform: "rotateX(58deg)",
                  transformStyle: "preserve-3d",
                }}
              >
                {/* Hinge notch */}
                <div className="mx-auto mb-1.5 h-1 w-20 rounded-full bg-black/25" />
                {/* Keyboard well silhouette */}
                <div className="mx-auto h-5 w-4/5 rounded bg-black/20" />
                {/* Trackpad silhouette */}
                <div className="mx-auto mt-1.5 h-3.5 w-24 rounded-sm border border-black/15 bg-black/10" />
              </div>
            </div>
            <p className="mt-1 text-center font-mono text-[11px] text-charcoal-600">
              MacBook Pro · Chrome
            </p>
          </motion.div>

          {/* ================= SYNC CONNECTOR ================= */}
          <div className="flex shrink-0 flex-row items-center justify-center gap-2.5 lg:flex-col">
            <div className="h-px w-10 border-t border-dashed border-orange-500/50 lg:h-12 lg:w-px lg:border-l lg:border-t-0" />
            <div className="flex flex-col items-center gap-1.5">
              <motion.div
                animate={{ rotate: [0, 180, 360] }}
                transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-orange-500/40 bg-orange-100 text-orange-500 shadow-sm"
              >
                <RefreshCw className="h-4 w-4" />
              </motion.div>
              <span className="rounded-full border border-cloud-200 bg-cloud-100 px-2.5 py-0.5 font-mono text-[10px] font-medium text-charcoal-600">
                seq #14
              </span>
            </div>
            <div className="h-px w-10 border-t border-dashed border-orange-500/50 lg:h-12 lg:w-px lg:border-l lg:border-t-0" />
          </div>

          {/* ================= 3D ANGLED IPHONE 15 PRO ================= */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="w-full max-w-[265px] shrink-0"
            style={{ transformStyle: "preserve-3d" }}
          >
            <div
              className="relative mx-auto transition-transform duration-700 ease-out lg:[transform:rotateY(-16deg)_rotateX(5deg)] lg:hover:[transform:rotateY(-8deg)_rotateX(3deg)]"
              style={{ transformStyle: "preserve-3d" }}
            >
              {/* Side titanium buttons */}
              <div
                aria-hidden="true"
                className="absolute -left-[5px] top-24 h-7 w-[3px] rounded-l bg-[#3F3F46]"
              />
              <div
                aria-hidden="true"
                className="absolute -left-[5px] top-34 h-10 w-[3px] rounded-l bg-[#3F3F46]"
              />
              <div
                aria-hidden="true"
                className="absolute -right-[5px] top-28 h-12 w-[3px] rounded-r bg-[#3F3F46]"
              />

              {/* Titanium Outer Bezel */}
              <div className="relative rounded-[2.6rem] border-[4px] border-[#323238] bg-[#121215] p-2 shadow-[24px_32px_60px_-18px_rgba(0,0,0,0.45)]">
                {/* Screen Glass */}
                <div className="relative flex min-h-[455px] flex-col justify-between overflow-hidden rounded-[2.1rem] border border-cloud-200 bg-cloud-50 px-4 pb-3 pt-2.5">
                  {/* Glass reflection */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-tr from-transparent via-white/[0.03] to-white/[0.09]"
                  />

                  <div>
                    {/* Dynamic Island + Status */}
                    <div className="flex items-center justify-between text-[10px] font-medium text-charcoal-900">
                      <span className="font-mono">9:41</span>
                      <div className="h-4 w-16 rounded-full bg-[#121215]" />
                      <span className="font-mono text-charcoal-600">5G</span>
                    </div>

                    {/* App Header */}
                    <div className="mt-4 flex items-center justify-between border-b border-cloud-200 pb-2.5">
                      <div className="flex items-center gap-1.5">
                        <span className="inline-flex h-4 w-4 items-center justify-center rounded bg-orange-500 text-white">
                          <ArrowRight className="h-2.5 w-2.5 stroke-[2.5]" />
                        </span>
                        <span className="text-xs font-semibold text-charcoal-900">
                          Credora
                        </span>
                      </div>
                      <span className="rounded-full bg-orange-100 px-2 py-0.5 font-mono text-[10px] font-medium text-orange-500">
                        Resumed
                      </span>
                    </div>

                    {/* Resume Card */}
                    <div className="mt-4 rounded-xl border border-orange-500/40 bg-orange-100/45 p-3">
                      <p className="text-[11px] font-semibold text-orange-500">
                        Continue where you left off
                      </p>
                      <p className="mt-1 text-[11px] leading-relaxed text-charcoal-600">
                        Step 3 of 5, Loan details, editing{" "}
                        <span className="font-medium text-charcoal-900">
                          Loan amount
                        </span>
                        . MacBook · 2 saved scenarios.
                      </p>
                    </div>

                    {/* Restored active field */}
                    <div className="mt-3 rounded-xl border border-orange-500 bg-cloud-50 p-3 ring-2 ring-orange-500/15">
                      <span className="block text-[10px] text-charcoal-600">
                        Loan amount (focused)
                      </span>
                      <span className="mt-1 block font-mono text-base font-semibold tabular-nums text-charcoal-900">
                        ₹6,50,000
                      </span>
                    </div>

                    <div className="mt-2.5 grid grid-cols-2 gap-2 font-mono text-[10px]">
                      <div className="rounded-lg border border-cloud-200 bg-cloud-100 px-2.5 py-2 text-charcoal-600">
                        36 months
                      </div>
                      <div className="rounded-lg border border-cloud-200 bg-cloud-100 px-2.5 py-2 text-orange-500">
                        ₹21,430/mo
                      </div>
                    </div>
                  </div>

                  {/* Bottom CTA + Home Indicator */}
                  <div className="mt-4">
                    <div className="flex items-center justify-center gap-1.5 rounded-xl bg-charcoal-900 px-3 py-2.5 text-xs font-medium text-cloud-50">
                      <span>Resume exact screen</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </div>
                    <div className="mx-auto mt-3 h-1 w-20 rounded-full bg-charcoal-900/25" />
                  </div>
                </div>
              </div>
            </div>
            <p className="mt-3 text-center font-mono text-[11px] text-charcoal-600">
              iPhone 15 Pro · Safari
            </p>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
