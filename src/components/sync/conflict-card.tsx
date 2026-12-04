"use client";

import { useState } from "react";
import { GitMerge } from "lucide-react";
import type { LocalFieldRecord } from "@/client/local-db";
import { getFieldLabel } from "@/lib/fields";
import type { Json } from "@/lib/sync-core";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface ConflictCardProps {
  conflicts: LocalFieldRecord[];
  onResolve: (
    fieldId: string,
    choice: "mine" | "theirs" | { custom: Json }
  ) => Promise<void>;
}

function formatValue(val: unknown): string {
  if (val === null || val === undefined || val === "") return "—";
  if (typeof val === "object") return JSON.stringify(val);
  return String(val);
}

export function ConflictCard({ conflicts, onResolve }: ConflictCardProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [customInput, setCustomInput] = useState("");

  if (conflicts.length === 0) return null;

  return (
    <section
      aria-label="Sync conflicts"
      className="space-y-3 rounded-xl border border-orange-500/40 bg-orange-100/40 p-5"
    >
      <div className="flex items-center gap-2">
        <GitMerge className="h-4 w-4 text-orange-500" />
        <h2 className="text-sm font-semibold text-charcoal-900">
          {conflicts.length}{" "}
          {conflicts.length === 1
            ? "field edit needs your decision"
            : "field edits need your decision"}
        </h2>
      </div>

      <div className="space-y-3">
        {conflicts.map((field) => {
          const isEditing = editingId === field.fieldId;
          const isNumeric = typeof field.value === "number";

          return (
            <div
              key={field.fieldId}
              data-testid={`conflict-${field.fieldId}`}
              className="rounded-xl border border-cloud-200 bg-cloud-50 p-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm font-medium text-charcoal-900">
                  {getFieldLabel(field.fieldId)}
                </p>
                <span className="font-mono text-[11px] text-charcoal-600">
                  server rev {field.conflict?.serverRev}
                </span>
              </div>

              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                <div className="rounded-lg border border-cloud-200 bg-cloud-100 p-3">
                  <p className="text-[11px] font-medium text-charcoal-600">
                    Yours (this device)
                  </p>
                  <p className="mt-1 font-mono text-sm font-semibold text-charcoal-900">
                    {formatValue(field.value)}
                  </p>
                </div>

                <div className="rounded-lg border border-cloud-200 bg-cloud-100 p-3">
                  <p className="text-[11px] font-medium text-charcoal-600">
                    Theirs (other device)
                  </p>
                  <p className="mt-1 font-mono text-sm font-semibold text-charcoal-900">
                    {formatValue(field.conflict?.serverValue)}
                  </p>
                </div>
              </div>

              {isEditing ? (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const parsed: Json = isNumeric
                      ? Number(customInput)
                      : customInput;
                    void onResolve(field.fieldId, { custom: parsed });
                    setEditingId(null);
                  }}
                  className="mt-3 flex flex-wrap gap-2"
                >
                  <Input
                    value={customInput}
                    type={isNumeric ? "number" : "text"}
                    onChange={(e) => setCustomInput(e.target.value)}
                    placeholder="Enter custom value"
                    className="h-8 flex-1 text-xs"
                  />
                  <Button
                    type="submit"
                    size="xs"
                    className="bg-charcoal-900 text-cloud-50 hover:bg-charcoal-800"
                  >
                    Save custom
                  </Button>
                  <Button
                    type="button"
                    size="xs"
                    variant="ghost"
                    onClick={() => setEditingId(null)}
                  >
                    Cancel
                  </Button>
                </form>
              ) : (
                <div className="mt-3 flex flex-wrap gap-2">
                  <Button
                    type="button"
                    size="xs"
                    onClick={() => void onResolve(field.fieldId, "mine")}
                    className="bg-charcoal-900 text-cloud-50 hover:bg-charcoal-800"
                  >
                    Keep yours
                  </Button>
                  <Button
                    type="button"
                    size="xs"
                    variant="outline"
                    onClick={() => void onResolve(field.fieldId, "theirs")}
                    className="border-cloud-200 bg-cloud-50"
                  >
                    Use theirs
                  </Button>
                  <Button
                    type="button"
                    size="xs"
                    variant="ghost"
                    onClick={() => {
                      setEditingId(field.fieldId);
                      setCustomInput(formatValue(field.value));
                    }}
                  >
                    Edit manually
                  </Button>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
