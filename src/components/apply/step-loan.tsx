"use client";

import { Plus, Trash2, ChevronDown, ChevronUp } from "lucide-react";
import { useField } from "@/client/hooks";
import type { CredoraLocalDb, LocalFieldRecord } from "@/client/local-db";
import {
  calculateEmi,
  LOAN_PRODUCTS,
  type LoanProduct,
} from "@/lib/emi";
import { validateFieldValue, type SavedScenario } from "@/lib/fields";
import { MoneyText } from "@/components/brand/money-text";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { FieldConflictBadge } from "@/components/sync/field-conflict-badge";

interface StepLoanProps {
  db: CredoraLocalDb | null;
  appId: string;
  readOnly?: boolean;
  fields?: Record<string, LocalFieldRecord>;
  compareOpen: boolean;
  onToggleCompare: (open: boolean) => void;
}

export function StepLoan({
  db,
  appId,
  readOnly,
  fields,
  compareOpen,
  onToggleCompare,
}: StepLoanProps) {
  const product = useField<LoanProduct>(db, appId, "loan.product", "personal");
  const amount = useField<number>(db, appId, "loan.amount", 500000);
  const tenure = useField<number>(db, appId, "loan.tenure", 36);
  const purpose = useField<string>(db, appId, "loan.purpose", "");
  const scenarios = useField<SavedScenario[]>(
    db,
    appId,
    "scratch.scenarios",
    []
  );

  const selectedProduct = LOAN_PRODUCTS[product.value] ?? LOAN_PRODUCTS.personal;
  const emi = calculateEmi(
    Number(amount.value) || 50000,
    selectedProduct.annualRate,
    Number(tenure.value) || 6
  );

  function saveCurrentScenario() {
    const list = Array.isArray(scenarios.value) ? scenarios.value : [];
    const next: SavedScenario = {
      id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
      product: selectedProduct.id,
      amount: emi.principal,
      tenure: emi.tenureMonths,
      monthlyEmi: emi.monthlyEmi,
      totalInterest: emi.totalInterest,
      createdAt: new Date().toISOString(),
    };
    scenarios.setValue([...list.slice(-9), next], true);
    if (!compareOpen) onToggleCompare(true);
  }

  function removeScenario(id: string) {
    const list = Array.isArray(scenarios.value) ? scenarios.value : [];
    scenarios.setValue(
      list.filter((s) => s.id !== id),
      true
    );
  }

  const purposeErr =
    purpose.value !== ""
      ? (() => {
          const r = validateFieldValue("loan.purpose", purpose.value);
          return r.success ? null : r.error;
        })()
      : null;

  return (
    <div className="space-y-6">
      <div className="grid gap-3 sm:grid-cols-3">
        {(Object.keys(LOAN_PRODUCTS) as LoanProduct[]).map((key) => {
          const item = LOAN_PRODUCTS[key];
          const active = product.value === key;
          return (
            <button
              key={key}
              type="button"
              disabled={readOnly}
              data-field-id={active ? "loan.product" : undefined}
              onClick={() => product.setValue(key, true)}
              className={`rounded-xl border p-4 text-left transition-colors ${
                active
                  ? "border-orange-500 bg-orange-100/50"
                  : "border-cloud-200 bg-cloud-50 hover:border-charcoal-600/40"
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-charcoal-900">
                  {item.label}
                </span>
                <span className="font-mono text-xs font-medium text-orange-500">
                  {item.annualRate}%
                </span>
              </div>
              <p className="mt-1.5 text-xs text-charcoal-600">
                {item.description}
              </p>
            </button>
          );
        })}
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label htmlFor="loan.amount">Loan amount (₹50,000 – ₹25,00,000)</Label>
            <MoneyText
              amount={Number(amount.value) || 0}
              className="text-xs font-semibold text-charcoal-900"
            />
          </div>
          <Input
            id="loan.amount"
            data-field-id="loan.amount"
            type="number"
            min={50000}
            max={2500000}
            step={10000}
            value={amount.value}
            disabled={readOnly}
            onChange={(e) => amount.setValue(Number(e.target.value))}
            className="font-mono tabular-nums"
          />
          <input
            type="range"
            aria-label="Loan amount slider"
            min={50000}
            max={2500000}
            step={25000}
            disabled={readOnly}
            value={Math.min(2500000, Math.max(50000, Number(amount.value) || 50000))}
            onChange={(e) => amount.setValue(Number(e.target.value))}
            className="w-full accent-orange-500"
          />
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label htmlFor="loan.tenure">Tenure (6 – 84 months)</Label>
            <span className="font-mono text-xs font-semibold tabular-nums text-charcoal-900">
              {tenure.value} mo
            </span>
          </div>
          <Input
            id="loan.tenure"
            data-field-id="loan.tenure"
            type="number"
            min={6}
            max={84}
            value={tenure.value}
            disabled={readOnly}
            onChange={(e) => tenure.setValue(Number(e.target.value))}
            className="font-mono tabular-nums"
          />
          <input
            type="range"
            aria-label="Tenure slider"
            min={6}
            max={84}
            step={6}
            disabled={readOnly}
            value={Math.min(84, Math.max(6, Number(tenure.value) || 6))}
            onChange={(e) => tenure.setValue(Number(e.target.value))}
            className="w-full accent-orange-500"
          />
        </div>

        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="loan.purpose">
            Purpose of loan
            <FieldConflictBadge
              hasConflict={Boolean(fields?.["loan.purpose"]?.conflict)}
            />
          </Label>
          <Input
            id="loan.purpose"
            data-field-id="loan.purpose"
            value={purpose.value}
            disabled={readOnly}
            onChange={(e) => purpose.setValue(e.target.value)}
            placeholder="Home improvement, tuition, or vehicle purchase"
          />
          {purposeErr ? (
            <p className="text-xs text-red-600">{purposeErr}</p>
          ) : null}
        </div>
      </div>

      {/* Live EMI breakdown */}
      <div className="rounded-xl border border-cloud-200 bg-cloud-50 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="font-mono text-xs uppercase tracking-wider text-charcoal-600">
              Live EMI breakdown
            </p>
            <p className="mt-0.5 text-xs text-charcoal-600">
              {selectedProduct.label} at {selectedProduct.annualRate}% p.a.
            </p>
          </div>
          {!readOnly ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={saveCurrentScenario}
              className="border-orange-500/40 bg-orange-100/50 text-charcoal-900 hover:bg-orange-100"
            >
              <Plus className="mr-1.5 h-3.5 w-3.5 text-orange-500" />
              Save scenario
            </Button>
          ) : null}
        </div>

        <div className="mt-4 grid grid-cols-3 gap-4 border-t border-cloud-200 pt-4">
          <div>
            <p className="text-xs text-charcoal-600">Monthly EMI</p>
            <MoneyText
              amount={emi.monthlyEmi}
              className="mt-1 block text-lg font-semibold text-orange-500 sm:text-xl"
            />
          </div>
          <div>
            <p className="text-xs text-charcoal-600">Total interest</p>
            <MoneyText
              amount={emi.totalInterest}
              className="mt-1 block text-base font-semibold text-charcoal-900"
            />
          </div>
          <div>
            <p className="text-xs text-charcoal-600">Total payable</p>
            <MoneyText
              amount={emi.totalPayable}
              className="mt-1 block text-base font-semibold text-charcoal-900"
            />
          </div>
        </div>
      </div>

      {/* Compare tenures panel */}
      <div className="rounded-xl border border-cloud-200 bg-cloud-50">
        <button
          type="button"
          onClick={() => onToggleCompare(!compareOpen)}
          className="flex w-full items-center justify-between px-5 py-3.5 text-left text-sm font-medium text-charcoal-900"
        >
          <span>
            Compare tenures ({Array.isArray(scenarios.value) ? scenarios.value.length : 0} saved)
          </span>
          {compareOpen ? (
            <ChevronUp className="h-4 w-4 text-charcoal-600" />
          ) : (
            <ChevronDown className="h-4 w-4 text-charcoal-600" />
          )}
        </button>

        {compareOpen ? (
          <div className="border-t border-cloud-200 p-4">
            {!Array.isArray(scenarios.value) || scenarios.value.length === 0 ? (
              <p className="text-xs text-charcoal-600">
                No saved scenarios yet. Adjust amount or tenure above and click
                &ldquo;Save scenario&rdquo; to compare options side by side.
              </p>
            ) : (
              <div className="space-y-2">
                {scenarios.value.map((sc) => (
                  <div
                    key={sc.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-cloud-200 bg-cloud-100 px-3.5 py-2.5 text-xs"
                  >
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="font-medium capitalize text-charcoal-900">
                        {sc.product}
                      </span>
                      <MoneyText amount={sc.amount} className="text-charcoal-900" />
                      <span className="font-mono text-charcoal-600">
                        {sc.tenure} mo
                      </span>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className="font-mono font-semibold text-orange-500">
                        <MoneyText amount={sc.monthlyEmi} />/mo
                      </span>
                      {!readOnly ? (
                        <button
                          type="button"
                          onClick={() => removeScenario(sc.id)}
                          aria-label="Remove scenario"
                          className="text-charcoal-600 hover:text-charcoal-900"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      ) : null}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : null}
      </div>
    </div>
  );
}
