import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";

export function LandingNavbar() {
  return (
    <header className="sticky top-0 z-40 border-b border-cloud-200 bg-cloud-50/90 backdrop-blur-sm">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
        <Logo href="/" size="md" />

        <nav
          aria-label="Primary"
          className="hidden items-center gap-6 text-sm text-charcoal-600 md:flex"
        >
          <a
            href="#how-it-works"
            className="transition-colors hover:text-charcoal-900"
          >
            How it works
          </a>
          <a
            href="#calculator"
            className="transition-colors hover:text-charcoal-900"
          >
            Calculator
          </a>
          <a
            href="#privacy"
            className="transition-colors hover:text-charcoal-900"
          >
            Privacy
          </a>
          <a href="#faq" className="transition-colors hover:text-charcoal-900">
            FAQ
          </a>
        </nav>

        <div className="flex items-center gap-2">
          <Link href="/sign-in">
            <Button
              variant="ghost"
              size="sm"
              className="text-charcoal-900 hover:bg-cloud-100"
            >
              Sign in
            </Button>
          </Link>
          <Link href="/sign-up">
            <Button
              size="sm"
              className="bg-charcoal-900 text-white hover:bg-charcoal-800"
            >
              Start an application
            </Button>
          </Link>
        </div>
      </div>
    </header>
  );
}
