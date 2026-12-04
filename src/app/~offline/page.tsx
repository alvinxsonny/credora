import Link from "next/link";
import { WifiOff, ArrowRight } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";

export default function OfflinePage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-cloud-50 px-6 text-center text-charcoal-900">
      <div className="w-full max-w-md rounded-xl border border-cloud-200 bg-cloud-100 p-8">
        <div className="mb-6 flex justify-center">
          <Logo href="/" size="md" />
        </div>
        <div className="mx-auto mb-4 flex h-11 w-11 items-center justify-center rounded-xl border border-cloud-200 bg-cloud-50 text-charcoal-900">
          <WifiOff className="h-5 w-5" />
        </div>
        <h1 className="text-xl font-semibold tracking-[-0.03em]">
          You are offline
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-charcoal-600">
          This page has not been cached yet, but your saved applications and
          offline workspace remain available on this device.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link href="/dashboard">
            <Button className="bg-charcoal-900 text-cloud-50 hover:bg-charcoal-800">
              Open dashboard
              <ArrowRight className="ml-1.5 h-4 w-4" />
            </Button>
          </Link>
          <Link href="/">
            <Button variant="outline" className="border-cloud-200 bg-cloud-50">
              Home
            </Button>
          </Link>
        </div>
      </div>
    </main>
  );
}
