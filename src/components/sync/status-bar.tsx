"use client";

import { RefreshCw, Wifi, WifiOff, AlertTriangle } from "lucide-react";
import type { SyncDeviceInfo, SyncState } from "@/client/engine";
import { Button } from "@/components/ui/button";
import { DevicesPopover } from "./devices-popover";

interface StatusBarProps {
  syncState: SyncState;
  simulatedOffline: boolean;
  pendingCount: number;
  conflictCount: number;
  lastSyncAt: number | null;
  deviceId: string;
  deviceName: string;
  devices: SyncDeviceInfo[];
  onToggleSimulatedOffline: (next: boolean) => void;
  onSyncNow: () => void;
  onRenameDevice: (name: string) => Promise<void>;
}

export function StatusBar({
  syncState,
  simulatedOffline,
  pendingCount,
  conflictCount,
  lastSyncAt,
  deviceId,
  deviceName,
  devices,
  onToggleSimulatedOffline,
  onSyncNow,
  onRenameDevice,
}: StatusBarProps) {
  const isOffline = syncState === "offline" || simulatedOffline;

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-cloud-200 bg-cloud-100 px-4 py-2.5 text-xs">
      <div className="flex flex-wrap items-center gap-3">
        <span className="inline-flex items-center gap-1.5 font-medium text-charcoal-900">
          {isOffline ? (
            <>
              <WifiOff className="h-3.5 w-3.5 text-orange-500" />
              <span>{simulatedOffline ? "Simulated offline" : "Offline"}</span>
            </>
          ) : syncState === "syncing" ? (
            <>
              <RefreshCw className="h-3.5 w-3.5 animate-spin text-orange-500" />
              <span>Syncing…</span>
            </>
          ) : syncState === "session_expired" ? (
            <>
              <AlertTriangle className="h-3.5 w-3.5 text-orange-500" />
              <span>Session expired · sign in to sync</span>
            </>
          ) : syncState === "error" ? (
            <>
              <AlertTriangle className="h-3.5 w-3.5 text-orange-500" />
              <span>Sync retrying…</span>
            </>
          ) : (
            <>
              <Wifi className="h-3.5 w-3.5 text-charcoal-600" />
              <span>Synced</span>
            </>
          )}
        </span>

        <span className="h-3 w-px bg-cloud-200" />

        <span
          data-testid="pending-count"
          className="font-mono text-charcoal-600"
        >
          {pendingCount > 0
            ? `${pendingCount} ${pendingCount === 1 ? "change" : "changes"} waiting`
            : "0 changes waiting"}
        </span>

        {conflictCount > 0 ? (
          <span className="rounded-full border border-orange-500/40 bg-orange-100 px-2 py-0.5 font-mono text-[11px] font-medium text-charcoal-900">
            {conflictCount} {conflictCount === 1 ? "conflict" : "conflicts"}
          </span>
        ) : null}

        {lastSyncAt ? (
          <span className="hidden font-mono text-[11px] text-charcoal-600 sm:inline">
            Last sync {new Date(lastSyncAt).toLocaleTimeString()}
          </span>
        ) : null}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <DevicesPopover
          deviceId={deviceId}
          deviceName={deviceName}
          devices={devices}
          onRenameDevice={onRenameDevice}
        />

        <button
          type="button"
          role="switch"
          aria-checked={simulatedOffline}
          onClick={() => onToggleSimulatedOffline(!simulatedOffline)}
          className={`inline-flex items-center gap-2 rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
            simulatedOffline
              ? "border-orange-500 bg-orange-100 text-charcoal-900"
              : "border-cloud-200 bg-cloud-50 text-charcoal-600 hover:text-charcoal-900"
          }`}
        >
          <span
            className={`h-2 w-2 rounded-full ${
              simulatedOffline ? "bg-orange-500" : "bg-cloud-200"
            }`}
          />
          Simulate offline
        </button>

        {!isOffline ? (
          <Button
            type="button"
            variant="ghost"
            size="xs"
            onClick={onSyncNow}
            aria-label="Sync now"
            className="text-charcoal-600 hover:text-charcoal-900"
          >
            <RefreshCw className="h-3.5 w-3.5" />
          </Button>
        ) : null}
      </div>
    </div>
  );
}
