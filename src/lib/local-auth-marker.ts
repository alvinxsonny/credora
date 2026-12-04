const MARKER_KEY = "credora:lastUser";

export interface LocalUserMarker {
  userId: string;
  name: string;
  email: string;
  isDemo?: boolean;
  savedAt: string;
}

export function getLocalUserMarker(): LocalUserMarker | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(MARKER_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<LocalUserMarker>;
    if (!parsed.userId || !parsed.email) return null;
    return {
      userId: parsed.userId,
      name: parsed.name ?? parsed.email,
      email: parsed.email,
      isDemo: parsed.isDemo,
      savedAt: parsed.savedAt ?? new Date().toISOString(),
    };
  } catch {
    return null;
  }
}

export function setLocalUserMarker(marker: Omit<LocalUserMarker, "savedAt">) {
  if (typeof window === "undefined") return;
  try {
    const payload: LocalUserMarker = {
      ...marker,
      savedAt: new Date().toISOString(),
    };
    window.localStorage.setItem(MARKER_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage quota / privacy mode errors
  }
}

export function clearLocalUserMarker() {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(MARKER_KEY);
  } catch {
    // Ignore
  }
}
