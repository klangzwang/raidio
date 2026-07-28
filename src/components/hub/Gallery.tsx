import type { RaidioboardEntry } from "../../lib/supabase";
import { GalleryCard } from "./GalleryCard";

interface GalleryProps {
  entries: RaidioboardEntry[];
  isLoading: boolean;
  error: string | null;
  onRetry: () => void;
}

export function Gallery({ entries, isLoading, error, onRetry }: GalleryProps) {
  if (isLoading) {
    return <p className="gallery-status">Galerie wird geladen …</p>;
  }

  if (error) {
    return (
      <div className="gallery-status gallery-status-error">
        <p>{error}</p>
        <button type="button" className="retry-button" onClick={onRetry}>
          Erneut versuchen
        </button>
      </div>
    );
  }

  if (entries.length === 0) {
    return <p className="gallery-status">Noch keine Raidioboards geteilt. Sei der Erste.</p>;
  }

  return (
    <div>
      {entries.map((entry) => (
        <GalleryCard key={entry.name} entry={entry} />
      ))}
    </div>
  );
}
