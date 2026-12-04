import { HardDrive, RefreshCw, Compass } from "lucide-react";

const PILLARS = [
  {
    icon: HardDrive,
    label: "01 · Capture",
    title: "Saved locally in 300 ms",
    body: "Every keystroke, active step, scroll offset, focused field, and EMI comparison scenario writes straight to IndexedDB on your device—no waiting on the network.",
  },
  {
    icon: RefreshCw,
    label: "02 · Sync",
    title: "Per-field versioned sync",
    body: "Changes push in idempotent batches every few seconds and flush with sendBeacon when a tab closes. Different-field edits across devices merge automatically.",
  },
  {
    icon: Compass,
    label: "03 · Resume",
    title: "Exact screen restoration",
    body: "Reopen on the same device after a crash or switch to another browser: Credora rebuilds the step, scroll position, focused field, and re-checks step locks.",
  },
];

export function HowItWorks() {
  return (
    <section
      id="how-it-works"
      className="border-b border-cloud-200 px-4 py-16 sm:px-6 sm:py-20"
    >
      <div className="mx-auto max-w-6xl">
        <div className="max-w-2xl">
          <p className="font-mono text-xs uppercase tracking-wider text-orange-500">
            Architecture
          </p>
          <h2 className="mt-2 text-2xl font-semibold tracking-[-0.03em] text-charcoal-900 sm:text-3xl">
            How it never loses your place
          </h2>
        </div>

        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {PILLARS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.label}
                className="rounded-xl border border-cloud-200 bg-cloud-100 p-6"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs text-charcoal-600">
                    {item.label}
                  </span>
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-cloud-200 bg-cloud-50 text-charcoal-900">
                    <Icon className="h-4 w-4" />
                  </span>
                </div>
                <h3 className="mt-5 text-base font-semibold tracking-[-0.02em] text-charcoal-900">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-charcoal-600">
                  {item.body}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
