import { ArrowRight } from "lucide-react";

export default function HomePage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-cloud-50 px-6 text-charcoal-900">
      <div className="flex items-center gap-2.5">
        <span className="text-3xl font-semibold tracking-[-0.03em] text-charcoal-900">
          Credora
        </span>
        <span
          aria-hidden="true"
          className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-orange-500 text-white"
        >
          <ArrowRight className="h-4 w-4 stroke-[2.25]" />
        </span>
      </div>
      <p className="mt-3 text-sm font-medium text-charcoal-600">
        Credit That Moves You Forward
      </p>
    </main>
  );
}
