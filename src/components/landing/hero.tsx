"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { ArrowRight, Check, Lock, Sparkles, Wifi } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export function LandingHero() {
  const router = useRouter();
  const [demoLoading, setDemoLoading] = useState(false);

  async function handleTryDemo() {
    setDemoLoading(true);
    try {
      const res = await fetch("/api/demo/start", { method: "POST" });
      const data = (await res.json()) as {
        error?: string;
        credentials?: { email: string; password: string };
      };
      if (!res.ok) {
        toast.error(data.error ?? "Unable to start demo.");
        return;
      }
      if (data.credentials && typeof window !== "undefined") {
        window.sessionStorage.setItem(
          "credora:demoCredentials",
          JSON.stringify(data.credentials)
        );
      }
      router.push("/dashboard");
    } catch {
      toast.error("Network error while creating demo session.");
    } finally {
      setDemoLoading(false);
    }
  }

  return (
    <section className="relative flex min-h-[calc(100svh-61px)] items-center overflow-hidden px-4 py-12 sm:px-6 lg:py-16">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/2 h-80 w-full max-w-4xl -translate-x-1/2 rounded-full bg-orange-100/45 blur-3xl"
      />

      <div className="relative mx-auto grid w-full max-w-6xl items-center gap-12 lg:grid-cols-[1.05fr_0.95fr]">
        {/* Left: Copy + CTAs */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="text-left"
        >
          <Badge
            variant="outline"
            className="border-cloud-200 bg-cloud-100 px-3 py-1 font-mono text-xs text-charcoal-600"
          >
            Credit That Moves You Forward
          </Badge>

          <h1 className="mt-6 text-4xl font-semibold tracking-[-0.03em] text-charcoal-900 sm:text-5xl lg:text-6xl lg:leading-[1.05]">
            A loan application that never loses your place.
          </h1>

          <p className="mt-5 max-w-xl text-base leading-relaxed text-charcoal-600 sm:text-lg">
            Start on your laptop, lose internet on the train, close the browser,
            and resume on your phone at the exact step, field, scroll position,
            and EMI scenario you left.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link href="/sign-up">
              <Button
                size="lg"
                className="bg-charcoal-900 px-5 text-white hover:bg-charcoal-800"
              >
                Start an application
                <ArrowRight className="ml-1.5 h-4 w-4" />
              </Button>
            </Link>
            <Button
              type="button"
              size="lg"
              variant="outline"
              onClick={handleTryDemo}
              disabled={demoLoading}
              className="border-orange-500/40 bg-cloud-50 px-5 text-charcoal-900 hover:bg-orange-100/60"
            >
              <Sparkles className="mr-1.5 h-4 w-4 text-orange-500" />
              {demoLoading ? "Starting demo…" : "Try the demo"}
            </Button>
          </div>

          <p className="mt-5 font-mono text-xs text-charcoal-600">
            Demo only · No real money or KYC · Instant throwaway account
          </p>
        </motion.div>

        {/* Right: Minimal 3D-layered loan form stack */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.08 }}
          aria-hidden="true"
          className="relative mx-auto w-full max-w-md lg:max-w-none"
          style={{ perspective: "1200px" }}
        >
          <div
            className="relative mx-auto w-full max-w-[430px] transition-transform duration-500 ease-out hover:[transform:rotateY(-3deg)_rotateX(2deg)]"
            style={{
              transform: "rotateY(-8deg) rotateX(4deg)",
              transformStyle: "preserve-3d",
            }}
          >
            {/* Back layer 2: Step 1 Personal */}
            <div
              className="absolute inset-x-6 -top-6 h-24 rounded-2xl border border-cloud-200 bg-cloud-100/90 p-4"
              style={{ transform: "translateZ(-48px) translateY(-6px)" }}
            >
              <div className="flex items-center justify-between text-[11px] font-mono text-charcoal-600">
                <span>Step 1 · Personal</span>
                <span className="inline-flex items-center gap-1 text-charcoal-900">
                  <Check className="h-3 w-3 text-orange-500" /> Valid
                </span>
              </div>
            </div>

            {/* Back layer 1: Step 2 Work */}
            <div
              className="absolute inset-x-3 -top-3 h-24 rounded-2xl border border-cloud-200 bg-cloud-100 p-4"
              style={{ transform: "translateZ(-24px) translateY(-2px)" }}
            >
              <div className="flex items-center justify-between text-[11px] font-mono text-charcoal-600">
                <span>Step 2 · Work &amp; Income</span>
                <span className="inline-flex items-center gap-1 text-charcoal-900">
                  <Check className="h-3 w-3 text-orange-500" /> Valid
                </span>
              </div>
            </div>

            {/* Front active card: Step 3 Loan Details */}
            <div
              className="relative rounded-2xl border border-cloud-200 bg-cloud-50 p-5 sm:p-6"
              style={{
                boxShadow:
                  "0 24px 48px -18px rgba(20, 20, 22, 0.14), 0 4px 12px -4px rgba(20, 20, 22, 0.06)",
              }}
            >
              {/* Top status strip */}
              <div className="flex items-center justify-between border-b border-cloud-200 pb-3.5">
                <div className="flex items-center gap-2">
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-orange-500 font-mono text-[10px] font-semibold text-white">
                    3
                  </span>
                  <span className="text-xs font-semibold text-charcoal-900">
                    Loan details &amp; EMI
                  </span>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-cloud-200 bg-cloud-100 px-2.5 py-0.5 font-mono text-[10px] text-charcoal-600">
                  <Wifi className="h-2.5 w-2.5 text-orange-500" />
                  Synced · seq #14
                </span>
              </div>

              {/* Mini stepper */}
              <div className="mt-4 grid grid-cols-5 gap-1.5">
                {[1, 2, 3, 4, 5].map((s) => (
                  <div
                    key={s}
                    className={`flex h-6 items-center justify-center rounded-md border font-mono text-[10px] ${
                      s === 3
                        ? "border-orange-500 bg-orange-100/60 font-semibold text-charcoal-900"
                        : s < 3
                          ? "border-cloud-200 bg-charcoal-900 text-white"
                          : "border-cloud-200 bg-cloud-100 text-charcoal-600"
                    }`}
                  >
                    {s > 3 ? <Lock className="h-2.5 w-2.5" /> : s}
                  </div>
                ))}
              </div>

              {/* Active focused field */}
              <div className="mt-4 space-y-3">
                <div className="rounded-xl border border-orange-500 bg-cloud-50 p-3 ring-3 ring-orange-500/15">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-medium text-charcoal-600">
                      Loan amount (focused)
                    </span>
                    <span className="font-mono text-[10px] text-orange-500">
                      saved locally
                    </span>
                  </div>
                  <div className="mt-1 flex items-center justify-between">
                    <span className="font-mono text-lg font-semibold tabular-nums text-charcoal-900">
                      ₹6,50,000
                    </span>
                    <span className="h-4 w-0.5 animate-pulse bg-orange-500" />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div className="rounded-xl border border-cloud-200 bg-cloud-100 p-3">
                    <span className="block text-[11px] text-charcoal-600">
                      Tenure
                    </span>
                    <span className="mt-0.5 block font-mono text-sm font-semibold tabular-nums text-charcoal-900">
                      36 months
                    </span>
                  </div>
                  <div className="rounded-xl border border-cloud-200 bg-cloud-100 p-3">
                    <span className="block text-[11px] text-charcoal-600">
                      Monthly EMI
                    </span>
                    <span className="mt-0.5 block font-mono text-sm font-semibold tabular-nums text-orange-500">
                      ₹21,430/mo
                    </span>
                  </div>
                </div>
              </div>

              {/* Footer hint */}
              <div className="mt-4 flex items-center justify-between border-t border-cloud-200 pt-3 font-mono text-[10px] text-charcoal-600">
                <span>2 saved scenarios</span>
                <span>0 changes waiting</span>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
