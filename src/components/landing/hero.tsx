"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { ArrowRight, Sparkles } from "lucide-react";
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
    <section className="relative overflow-hidden border-b border-cloud-200 px-4 py-16 sm:px-6 sm:py-24">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 -top-24 mx-auto h-72 max-w-3xl rounded-full bg-orange-100/50 blur-3xl"
      />

      <div className="relative mx-auto max-w-4xl text-center">
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
        >
          <Badge
            variant="outline"
            className="border-cloud-200 bg-cloud-100 px-3 py-1 font-mono text-xs text-charcoal-600"
          >
            Credit That Moves You Forward
          </Badge>

          <h1 className="mt-6 text-4xl font-semibold tracking-[-0.03em] text-charcoal-900 sm:text-6xl sm:leading-[1.06]">
            A loan application that never loses your place.
          </h1>

          <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-charcoal-600 sm:text-lg">
            Start on your laptop, lose internet on the train, close the browser,
            and resume on your phone at the exact step, field, scroll position,
            and EMI scenario you left.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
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

          <p className="mt-4 font-mono text-xs text-charcoal-600">
            Demo only · No real money or KYC · Instant throwaway account
          </p>
        </motion.div>
      </div>
    </section>
  );
}
