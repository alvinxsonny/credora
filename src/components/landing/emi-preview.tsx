"use client";

import { useState } from "react";
import { MoneyText } from "@/components/brand/money-text";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  calculateEmi,
  LOAN_PRODUCTS,
  type LoanProduct,
} from "@/lib/emi";

export function EmiPreview() {
  const [product, setProduct] = useState<LoanProduct>("personal");
  const [amount, setAmount] = useState(500000);
  const [tenure, setTenure] = useState(36);

  const selected = LOAN_PRODUCTS[product];
  const { monthlyEmi: monthly, totalInterest, totalPayable } = calculateEmi(
    amount,
    selected.annualRate,
    tenure
  );

  return (
    <section
      id="calculator"
      className="border-b border-cloud-200 px-4 py-16 sm:px-6 sm:py-20"
    >
      <div className="mx-auto max-w-6xl">
        <div className="grid items-start gap-8 lg:grid-cols-[1fr_1.1fr]">
          <div>
            <p className="font-mono text-xs uppercase tracking-wider text-orange-500">
              Live EMI calculator
            </p>
            <h2 className="mt-2 text-2xl font-semibold tracking-[-0.03em] text-charcoal-900 sm:text-3xl">
              Compare tenures before you apply
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-charcoal-600 sm:text-base">
              Inside the workspace, you can save multiple tenure scenarios side
              by side and sync them across devices. Try the demo rates below.
            </p>
            <p className="mt-4 font-mono text-xs text-charcoal-600">
              Simulated demo rates only · Reducing balance formula
            </p>
          </div>

          <div className="rounded-xl border border-cloud-200 bg-cloud-100 p-6">
            <Tabs
              value={product}
              onValueChange={(v) => setProduct(v as LoanProduct)}
            >
              <TabsList className="grid w-full grid-cols-3 bg-cloud-200/70">
                <TabsTrigger value="personal">Personal</TabsTrigger>
                <TabsTrigger value="education">Education</TabsTrigger>
                <TabsTrigger value="vehicle">Vehicle</TabsTrigger>
              </TabsList>
            </Tabs>

            <div className="mt-6 space-y-5">
              <div>
                <div className="flex items-center justify-between text-sm">
                  <label
                    htmlFor="preview-amount"
                    className="font-medium text-charcoal-900"
                  >
                    Loan amount
                  </label>
                  <MoneyText
                    amount={amount}
                    className="text-sm font-semibold text-charcoal-900"
                  />
                </div>
                <input
                  id="preview-amount"
                  type="range"
                  min={50000}
                  max={2500000}
                  step={25000}
                  value={amount}
                  onChange={(e) => setAmount(Number(e.target.value))}
                  className="mt-2.5 w-full accent-orange-500"
                />
              </div>

              <div>
                <div className="flex items-center justify-between text-sm">
                  <label
                    htmlFor="preview-tenure"
                    className="font-medium text-charcoal-900"
                  >
                    Tenure
                  </label>
                  <span className="font-mono text-sm font-semibold tabular-nums text-charcoal-900">
                    {tenure} months
                  </span>
                </div>
                <input
                  id="preview-tenure"
                  type="range"
                  min={6}
                  max={84}
                  step={6}
                  value={tenure}
                  onChange={(e) => setTenure(Number(e.target.value))}
                  className="mt-2.5 w-full accent-orange-500"
                />
              </div>
            </div>

            <div className="mt-6 grid grid-cols-3 gap-3 rounded-lg border border-cloud-200 bg-cloud-50 p-4">
              <div>
                <p className="text-[11px] text-charcoal-600">Monthly EMI</p>
                <MoneyText
                  amount={monthly}
                  className="mt-1 block text-base font-semibold text-orange-500 sm:text-lg"
                />
              </div>
              <div>
                <p className="text-[11px] text-charcoal-600">Total interest</p>
                <MoneyText
                  amount={totalInterest}
                  className="mt-1 block text-sm font-semibold text-charcoal-900 sm:text-base"
                />
              </div>
              <div>
                <p className="text-[11px] text-charcoal-600">
                  Rate ({selected.annualRate}% p.a.)
                </p>
                <MoneyText
                  amount={totalPayable}
                  className="mt-1 block text-sm font-semibold text-charcoal-900 sm:text-base"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
