import { ShieldAlert } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { SectionDivider } from "@/components/landing/section-divider";

const FAQS = [
  {
    q: "What happens if my device goes offline and never comes back?",
    a: "Changes that never reached the server stay only on that device until it reconnects. When you open another device, Credora clearly shows when the offline device was last seen and warns that it may have unsynced edits.",
  },
  {
    q: "Can I create a brand-new application while offline?",
    a: "Creating a brand-new application requires a connection once so the server can assign its ID. After that, every step, calculation, and draft edit works offline.",
  },
  {
    q: "How does document upload resume across devices?",
    a: "On the same device, the file blob and chunk index stay in IndexedDB so uploads resume automatically after a reload. On a second device, Credora shows server progress and asks you to re-select the same file.",
  },
  {
    q: "Is any real credit check or KYC performed?",
    a: "No. Everything is simulated for the SNH-WD-01 demo: fictional rates, rule-based pre-approval, and SHA-256 chunk hashes only. Do not enter real personal data.",
  },
];

export function PrivacyFaqFooter() {
  return (
    <>
      <section id="privacy" className="px-4 py-16 sm:px-6 sm:py-24">
        <div className="mx-auto max-w-6xl">
          <div className="rounded-xl border border-cloud-200 bg-cloud-100 p-6 sm:p-8">
            <div className="flex items-start gap-3">
              <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-orange-500/30 bg-orange-100 text-orange-500">
                <ShieldAlert className="h-4 w-4" />
              </span>
              <div>
                <h2 className="text-xl font-semibold tracking-[-0.03em] text-charcoal-900">
                  Privacy and honesty (Demo only)
                </h2>
                <p className="mt-2 max-w-3xl text-sm leading-relaxed text-charcoal-600">
                  Credora is a fictional loan-application prototype built for
                  resilient state synchronization. Do not enter real PAN
                  numbers, phone numbers, or sensitive documents. Local data is
                  stored in your browser&apos;s IndexedDB (isolated per signed-in
                  user, without extra client-side encryption) and field values
                  are never written to activity logs or analytics.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <SectionDivider />

      <section id="faq" className="px-4 py-16 sm:px-6 sm:py-24">
        <div className="mx-auto max-w-6xl">
          <p className="font-mono text-xs uppercase tracking-wider text-orange-500">
            FAQ
          </p>
          <h2 className="mt-2 text-2xl font-semibold tracking-[-0.03em] text-charcoal-900 sm:text-3xl">
            Common questions
          </h2>

          <div className="mt-8 grid gap-4 md:grid-cols-2">
            {FAQS.map((item) => (
              <div
                key={item.q}
                className="rounded-xl border border-cloud-200 bg-cloud-100 p-5"
              >
                <h3 className="text-sm font-semibold text-charcoal-900">
                  {item.q}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-charcoal-600">
                  {item.a}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <SectionDivider />

      <footer className="px-4 py-10 sm:px-6">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4">
          <Logo href="/" size="sm" showTagline />
          <p className="font-mono text-xs text-charcoal-600">
            Demo only · SNH&apos;26 Web Development (SNH-WD-01)
          </p>
        </div>
      </footer>
    </>
  );
}
