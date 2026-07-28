import { useCallback, useEffect, useState } from "react";
import { listRaidioboards, type RaidioboardEntry } from "../lib/supabase";

interface UseGalleryResult {
  entries: RaidioboardEntry[];
  isLoading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
  /** Optimistically insert a freshly uploaded entry without waiting on a refetch. */
  addOptimistic: (entry: RaidioboardEntry) => void;
}

export function useGallery(): UseGalleryResult {
  const [entries, setEntries] = useState<RaidioboardEntry[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await listRaidioboards();
      setEntries(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unbekannter Fehler beim Laden der Galerie.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const addOptimistic = useCallback((entry: RaidioboardEntry) => {
    setEntries((current) => [entry, ...current]);
  }, []);

  return { entries, isLoading, error, refresh, addOptimistic };
}
