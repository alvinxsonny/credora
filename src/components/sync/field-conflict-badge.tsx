import { AlertTriangle } from "lucide-react";

export function FieldConflictBadge({ hasConflict }: { hasConflict?: boolean }) {
  if (!hasConflict) return null;
  return (
    <span className="ml-2 inline-flex items-center gap-1 rounded-md border border-orange-500/40 bg-orange-100 px-1.5 py-0.5 font-mono text-[10px] font-medium text-charcoal-900">
      <AlertTriangle className="h-2.5 w-2.5 text-orange-500" />
      Conflict
    </span>
  );
}
