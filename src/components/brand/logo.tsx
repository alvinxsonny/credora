import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { cn } from "cn";

interface LogoProps {
  href?: string;
  size?: "sm" | "md" | "lg";
  className?: string;
  showTagline?: boolean;
}

export function Logo({
  href = "/",
  size = "md",
  className,
  showTagline = false,
}: LogoProps) {
  const textClasses = {
    sm: "text-base",
    md: "text-lg",
    lg: "text-2xl",
  }[size];

  const markClasses = {
    sm: "h-4 w-4 rounded-[5px]",
    md: "h-5 w-5 rounded-md",
    lg: "h-6 w-6 rounded-lg",
  }[size];

  const iconClasses = {
    sm: "h-2.5 w-2.5",
    md: "h-3 w-3",
    lg: "h-3.5 w-3.5",
  }[size];

  const content = (
    <span className={cn("inline-flex flex-col", className)}>
      <span className="inline-flex items-center gap-2">
        <span
          className={cn(
            "font-semibold tracking-[-0.03em] text-charcoal-900",
            textClasses
          )}
        >
          Credora
        </span>
        <span
          aria-hidden="true"
          className={cn(
            "inline-flex items-center justify-center bg-orange-500 text-white",
            markClasses
          )}
        >
          <ArrowRight className={cn("stroke-[2.5]", iconClasses)} />
        </span>
      </span>
      {showTagline ? (
        <span className="mt-1 text-xs font-medium text-charcoal-600">
          Credit That Moves You Forward
        </span>
      ) : null}
    </span>
  );

  if (!href) return content;

  return (
    <Link
      href={href}
      className="inline-flex items-center rounded-md outline-none focus-visible:ring-2 focus-visible:ring-orange-500/40"
    >
      {content}
    </Link>
  );
}
