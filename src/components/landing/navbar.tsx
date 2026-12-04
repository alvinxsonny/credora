import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { ThemeToggle } from "@/components/brand/theme-toggle";
import { Button } from "@/components/ui/button";

export function LandingNavbar() {
  return (
    <header className="sticky top-0 z-40 border-b border-cloud-200/80 bg-cloud-50/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6 md:grid md:grid-cols-[1fr_auto_1fr]">
        <div className="flex items-center justify-start">
          <Logo href="/" size="md" />
        </div>

        <nav
          aria-label="Primary"
          className="hidden items-center justify-center gap-7 text-sm font-medium text-charcoal-600 md:flex"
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

        <div className="flex items-center justify-end gap-2">
          <ThemeToggle />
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
              className="bg-charcoal-900 text-cloud-50 hover:bg-charcoal-800"
            >
              Start an application
            </Button>
          </Link>
        </div>
      </div>
    </header>
  );
}
