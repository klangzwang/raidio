import { useCallback, useEffect, useState } from "react";

const STORAGE_KEY = "communityHub.lastUploadAt";
const COOLDOWN_MS = 10 * 60 * 1000; // 1 upload per 10 minutes

function readLastUploadAt(): number | null {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return null;
  const parsed = Number(raw);
  return Number.isFinite(parsed) ? parsed : null;
}

interface UseUploadRateLimitResult {
  /** True while the user is not allowed to upload (and dev mode is off). */
  isLocked: boolean;
  /** Milliseconds remaining until the lock lifts. 0 when not locked. */
  remainingMs: number;
  /** Human-readable "mm:ss" remaining time. */
  remainingLabel: string;
  /** Call right after a successful upload to start a new cooldown window. */
  registerUpload: () => void;
  devModeEnabled: boolean;
  setDevModeEnabled: (enabled: boolean) => void;
}

export function useUploadRateLimit(): UseUploadRateLimitResult {
  const [lastUploadAt, setLastUploadAt] = useState<number | null>(readLastUploadAt);
  const [now, setNow] = useState<number>(Date.now());

  // TODO: Dev-only – vor Release entfernen
  // Lets developers bypass the 10-minute cooldown during local testing.
  const [devModeEnabled, setDevModeEnabled] = useState<boolean>(false);

  useEffect(() => {
    const interval = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(interval);
  }, []);

  const remainingMs = (() => {
    if (devModeEnabled || lastUploadAt === null) return 0;
    const elapsed = now - lastUploadAt;
    return Math.max(0, COOLDOWN_MS - elapsed);
  })();

  const isLocked = remainingMs > 0;

  const registerUpload = useCallback(() => {
    const timestamp = Date.now();
    localStorage.setItem(STORAGE_KEY, String(timestamp));
    setLastUploadAt(timestamp);
  }, []);

  const totalSeconds = Math.ceil(remainingMs / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  const remainingLabel = `${minutes}:${seconds.toString().padStart(2, "0")}`;

  return {
    isLocked,
    remainingMs,
    remainingLabel,
    registerUpload,
    devModeEnabled,
    setDevModeEnabled,
  };
}
