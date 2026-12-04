import { cn } from "cn";

interface MoneyTextProps {
  amount: number;
  className?: string;
  suffix?: string;
}

const inrFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

export function MoneyText({ amount, className, suffix }: MoneyTextProps) {
  const safe = Number.isFinite(amount) ? Math.round(amount) : 0;
  return (
    <span className={cn("font-mono tabular-nums", className)}>
      {inrFormatter.format(safe)}
      {suffix ? (
        <span className="font-sans text-[0.8em] text-charcoal-600">
          {suffix}
        </span>
      ) : null}
    </span>
  );
}
