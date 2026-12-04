import { WifiOff, GitMerge } from "lucide-react";

export function OfflineAndConflicts() {
  return (
    <section className="border-b border-cloud-200 px-4 py-16 sm:px-6 sm:py-20">
      <div className="mx-auto grid max-w-6xl gap-8 lg:grid-cols-2">
        {/* Works offline */}
        <div className="rounded-xl border border-cloud-200 bg-cloud-100 p-6 sm:p-8">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-cloud-200 bg-cloud-50 text-charcoal-900">
              <WifiOff className="h-4 w-4" />
            </span>
            <h2 className="text-xl font-semibold tracking-[-0.03em] text-charcoal-900">
              Works offline
            </h2>
          </div>

          <p className="mt-3 text-sm leading-relaxed text-charcoal-600">
            The entire workspace shell is precached on your device. Drop your
            connection mid-form, open steps you have never visited yet, and keep
            editing—your pending-changes counter tracks everything until you are
            back online.
          </p>

          <div className="mt-6 rounded-lg border border-cloud-200 bg-cloud-50 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="inline-flex items-center gap-2 font-medium text-charcoal-900">
                <span className="h-2 w-2 rounded-full bg-orange-500" />
                Offline · Saved on this device
              </span>
              <span className="rounded-full border border-orange-500/30 bg-orange-100 px-2.5 py-0.5 font-mono text-[11px] text-charcoal-900">
                3 changes waiting
              </span>
            </div>
            <p className="mt-2 font-mono text-[11px] text-charcoal-600">
              Auto-syncs with exponential backoff as soon as connectivity
              returns.
            </p>
          </div>
        </div>

        {/* Conflicts handled */}
        <div className="rounded-xl border border-cloud-200 bg-cloud-100 p-6 sm:p-8">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-cloud-200 bg-cloud-50 text-charcoal-900">
              <GitMerge className="h-4 w-4" />
            </span>
            <h2 className="text-xl font-semibold tracking-[-0.03em] text-charcoal-900">
              Conflicts handled cleanly
            </h2>
          </div>

          <p className="mt-3 text-sm leading-relaxed text-charcoal-600">
            Edits to different fields merge without asking. When two offline
            devices edit the same field from the same revision, Credora shows a
            side-by-side resolution card so nothing is silently overwritten.
          </p>

          <div className="mt-6 rounded-lg border border-cloud-200 bg-cloud-50 p-4">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-charcoal-900">
                Conflict on Monthly income
              </span>
              <span className="font-mono text-[11px] text-orange-500">
                rev 3 vs rev 4
              </span>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2.5 text-xs">
              <div className="rounded-lg border border-cloud-200 bg-cloud-100 p-2.5">
                <span className="text-[11px] text-charcoal-600">Yours</span>
                <p className="mt-1 font-mono font-semibold tabular-nums text-charcoal-900">
                  ₹95,000
                </p>
              </div>
              <div className="rounded-lg border border-cloud-200 bg-cloud-100 p-2.5">
                <span className="text-[11px] text-charcoal-600">
                  Theirs (Phone B)
                </span>
                <p className="mt-1 font-mono font-semibold tabular-nums text-charcoal-900">
                  ₹1,05,000
                </p>
              </div>
            </div>
            <div className="mt-3 flex flex-wrap gap-2 text-[11px] font-medium">
              <span className="rounded-md bg-charcoal-900 px-2.5 py-1 text-white">
                Keep yours
              </span>
              <span className="rounded-md border border-cloud-200 bg-cloud-50 px-2.5 py-1 text-charcoal-900">
                Use theirs
              </span>
              <span className="rounded-md border border-cloud-200 bg-cloud-50 px-2.5 py-1 text-charcoal-600">
                Edit manually
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
