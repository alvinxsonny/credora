"use client";

import { useState } from "react";
import { Laptop } from "lucide-react";
import type { SyncDeviceInfo } from "@/client/engine";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

interface DevicesPopoverProps {
  deviceId: string;
  deviceName: string;
  devices: SyncDeviceInfo[];
  onRenameDevice: (name: string) => Promise<void>;
}

function formatPresence(lastSeenIso: string): {
  online: boolean;
  label: string;
} {
  const diffMs = Math.max(0, Date.now() - new Date(lastSeenIso).getTime());
  if (diffMs <= 30_000) {
    return { online: true, label: "Online" };
  }
  const secs = Math.floor(diffMs / 1000);
  if (secs < 60) {
    return { online: false, label: `Last seen ${secs}s ago` };
  }
  const mins = Math.floor(secs / 60);
  if (mins < 60) {
    return { online: false, label: `Last seen ${mins}m ago` };
  }
  const hrs = Math.floor(mins / 60);
  return { online: false, label: `Last seen ${hrs}h ago` };
}

export function DevicesPopover({
  deviceId,
  deviceName,
  devices,
  onRenameDevice,
}: DevicesPopoverProps) {
  const [draftName, setDraftName] = useState(deviceName);
  const [saving, setSaving] = useState(false);

  async function handleSaveName(e: React.FormEvent) {
    e.preventDefault();
    if (!draftName.trim()) return;
    setSaving(true);
    try {
      await onRenameDevice(draftName.trim());
    } finally {
      setSaving(false);
    }
  }

  return (
    <Popover>
      <PopoverTrigger
        render={
          <Button
            type="button"
            variant="outline"
            size="xs"
            className="border-cloud-200 bg-cloud-50 text-charcoal-900"
          >
            <Laptop className="mr-1.5 h-3.5 w-3.5 text-charcoal-600" />
            Devices ({Math.max(1, devices.length)})
          </Button>
        }
      />
      <PopoverContent className="w-80 border-cloud-200 bg-cloud-50 p-4">
        <div className="space-y-4">
          <div>
            <h3 className="text-xs font-semibold text-charcoal-900">
              Active &amp; recent devices
            </h3>
            <p className="mt-0.5 text-[11px] text-charcoal-600">
              Devices not seen for 30s are marked offline.
            </p>
          </div>

          <ul className="space-y-2">
            {devices.length === 0 ? (
              <li className="rounded-lg border border-cloud-200 bg-cloud-100 px-3 py-2 text-xs">
                <p className="font-medium text-charcoal-900">
                  {deviceName} (This device)
                </p>
                <p className="font-mono text-[11px] text-charcoal-600">
                  Local session
                </p>
              </li>
            ) : (
              devices.map((dev) => {
                const isSelf = dev.deviceId === deviceId;
                const presence = formatPresence(dev.lastSeenAt);
                return (
                  <li
                    key={dev.deviceId}
                    className="flex items-center justify-between gap-2 rounded-lg border border-cloud-200 bg-cloud-100 px-3 py-2 text-xs"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-medium text-charcoal-900">
                        {dev.deviceName}
                        {isSelf ? " (This device)" : ""}
                      </p>
                      <p className="font-mono text-[11px] text-charcoal-600">
                        {presence.label}
                      </p>
                    </div>
                    <span
                      className={`h-2 w-2 shrink-0 rounded-full ${
                        presence.online ? "bg-orange-500" : "bg-cloud-200"
                      }`}
                    />
                  </li>
                );
              })
            )}
          </ul>

          <form
            onSubmit={handleSaveName}
            className="space-y-2 border-t border-cloud-200 pt-3"
          >
            <label
              htmlFor="device-name-input"
              className="block text-[11px] font-medium text-charcoal-600"
            >
              Rename this device
            </label>
            <div className="flex gap-2">
              <Input
                id="device-name-input"
                value={draftName}
                onChange={(e) => setDraftName(e.target.value)}
                placeholder={deviceName}
                className="h-8 text-xs"
              />
              <Button
                type="submit"
                size="xs"
                disabled={saving}
                className="bg-charcoal-900 text-cloud-50 hover:bg-charcoal-800"
              >
                Save
              </Button>
            </div>
          </form>
        </div>
      </PopoverContent>
    </Popover>
  );
}
