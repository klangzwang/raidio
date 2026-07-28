interface DevModeToggleProps {
  enabled: boolean;
  onChange: (enabled: boolean) => void;
}

// TODO: Dev-only – vor Release entfernen
// Entire component exists purely to bypass the upload cooldown while testing.
// It is styled deliberately loud (orange dashed border) so nobody mistakes it
// for a real, user-facing setting.
export function DevModeToggle({ enabled, onChange }: DevModeToggleProps) {
  return (
    <label className="dev-mode-toggle">
      <input
        type="checkbox"
        checked={enabled}
        onChange={(event) => onChange(event.target.checked)}
      />
      <span className="dev-mode-badge">DEV ONLY</span>
      <span>Upload-Sperre deaktivieren (Testzwecke)</span>
    </label>
  );
}
