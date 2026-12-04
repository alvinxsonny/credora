"use client";

import { useEffect, useState } from "react";
import { History } from "lucide-react";
import { getFieldLabel } from "@/lib/fields";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { formatRelativeTime } from "./resume-card";

interface ActivityItem {
  id: string;
  deviceId: string;
  type: string;
  detail: Record<string, unknown>;
  createdAt: string;
}

function describeActivity(item: ActivityItem): string {
  const d = item.detail ?? {};
  switch (item.type) {
    case "application_created":
      return "Application created";
    case "demo_seeded":
      return `Demo persona pre-filled (${String(d.fieldCount ?? 0)} fields)`;
    case "fields_synced": {
      const ids = Array.isArray(d.fieldIds) ? (d.fieldIds as string[]) : [];
      const labels = ids.slice(0, 3).map(getFieldLabel);
      const extra = ids.length > 3 ? ` +${ids.length - 3} more` : "";
      return `Synced ${labels.join(", ")}${extra}`;
    }
    case "conflict_detected": {
      const ids = Array.isArray(d.fieldIds) ? (d.fieldIds as string[]) : [];
      return `Conflict detected on ${ids.map(getFieldLabel).join(", ")}`;
    }
    case "upload_started":
      return `Started ${d.slot === "idProof" ? "ID proof" : "Income proof"} upload`;
    case "upload_completed":
      return `Completed ${d.slot === "idProof" ? "ID proof" : "Income proof"} upload`;
    case "application_submitted":
      return `Submitted (${String(d.referenceNo ?? "")})`;
    default:
      return item.type.replace(/_/g, " ");
  }
}

export function ActivityDrawer({ appId }: { appId: string }) {
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<ActivityItem[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    async function load() {
      setLoading(true);
      try {
        const res = await fetch(`/api/applications/${appId}/activity`);
        if (!res.ok) return;
        const data = (await res.json()) as { activity: ActivityItem[] };
        if (!cancelled) setItems(data.activity ?? []);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, [open, appId]);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger
        render={
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="border-cloud-200 bg-cloud-100 text-charcoal-900"
          >
            <History className="mr-1.5 h-3.5 w-3.5" />
            Activity
          </Button>
        }
      />
      <SheetContent className="border-cloud-200 bg-cloud-50">
        <SheetHeader>
          <SheetTitle>Activity timeline</SheetTitle>
          <SheetDescription>
            Sync, upload, and submission events (field values are never logged).
          </SheetDescription>
        </SheetHeader>

        <div className="mt-6 space-y-3 overflow-y-auto pr-1">
          {loading ? (
            <p className="text-xs text-charcoal-600">Loading activity…</p>
          ) : items.length === 0 ? (
            <p className="text-xs text-charcoal-600">No activity recorded yet.</p>
          ) : (
            items.map((item) => (
              <div
                key={item.id}
                className="rounded-lg border border-cloud-200 bg-cloud-100 px-3.5 py-2.5 text-xs"
              >
                <p className="font-medium text-charcoal-900">
                  {describeActivity(item)}
                </p>
                <p className="mt-1 font-mono text-[11px] text-charcoal-600">
                  {formatRelativeTime(item.createdAt)} · {item.deviceId.slice(0, 12)}
                </p>
              </div>
            ))
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
