import type { ReactNode } from "react";

interface ToggleButtonProps {
  label: string;
  active: boolean;
  onToggle: () => void;
  variant?: "default" | "record" | "solo" | "mute" | "arm";
  icon?: ReactNode;
  width?: number;
}

const VARIANT_ACTIVE_BG: Record<string, string> = {
  default: "var(--color-live-accent)",
  record: "var(--color-live-record)",
  solo: "var(--color-live-chip-3)",
  mute: "var(--color-live-text-dim)",
  arm: "var(--color-live-record)",
};

export function ToggleButton({
  label,
  active,
  onToggle,
  variant = "default",
  icon,
  width,
}: ToggleButtonProps) {
  const activeBg = VARIANT_ACTIVE_BG[variant];
  return (
    <button
      onClick={onToggle}
      className="h-6 px-2.5 rounded-sm text-[11px] font-medium flex items-center justify-center gap-1 transition-colors border"
      style={{
        width,
        background: active ? activeBg : "var(--color-live-surface-raised)",
        borderColor: active ? activeBg : "var(--color-live-border-light)",
        color: active
          ? variant === "solo"
            ? "#1a1a1a"
            : "#1a1a1a"
          : "var(--color-live-text-dim)",
      }}
    >
      {icon}
      {label}
    </button>
  );
}

interface MomentaryButtonProps {
  label: string;
  onTrigger?: () => void;
  width?: number;
}

export function MomentaryButton({ label, onTrigger, width }: MomentaryButtonProps) {
  return (
    <button
      onMouseDown={onTrigger}
      className="h-6 px-2.5 rounded-sm text-[11px] font-medium flex items-center justify-center
                 bg-(--color-live-surface-raised) border border-(--color-live-border-light)
                 text-(--color-live-text-dim) active:bg-(--color-live-accent) active:text-[#1a1a1a]
                 active:border-(--color-live-accent) transition-colors"
      style={{ width }}
    >
      {label}
    </button>
  );
}

interface RadioGroupProps {
  options: string[];
  value: number;
  onChange: (index: number) => void;
}

export function RadioGroup({ options, value, onChange }: RadioGroupProps) {
  return (
    <div
      className="inline-flex rounded-sm border border-(--color-live-border-light) overflow-hidden"
      role="radiogroup"
    >
      {options.map((opt, i) => (
        <button
          key={opt}
          onClick={() => onChange(i)}
          role="radio"
          aria-checked={value === i}
          className="h-6 px-2.5 text-[11px] font-medium transition-colors"
          style={{
            background: value === i ? "var(--color-live-accent)" : "var(--color-live-surface-raised)",
            color: value === i ? "#1a1a1a" : "var(--color-live-text-dim)",
            borderRight:
              i < options.length - 1 ? "1px solid var(--color-live-border-light)" : "none",
          }}
        >
          {opt}
        </button>
      ))}
    </div>
  );
}

interface PowerButtonProps {
  active: boolean;
  onToggle: () => void;
}

export function PowerButton({ active, onToggle }: PowerButtonProps) {
  return (
    <button
      onClick={onToggle}
      aria-label="Device on/off"
      className="w-5 h-5 rounded-full border flex items-center justify-center transition-colors"
      style={{
        background: active ? "var(--color-live-accent)" : "var(--color-live-surface-inset)",
        borderColor: active ? "var(--color-live-accent)" : "var(--color-live-border-light)",
      }}
    >
      <svg width="10" height="10" viewBox="0 0 10 10">
        <path
          d="M5 1 V4.5 M2 2.5 A4 4 0 1 0 8 2.5"
          stroke={active ? "#1a1a1a" : "var(--color-live-text-faint)"}
          strokeWidth="1.3"
          fill="none"
          strokeLinecap="round"
        />
      </svg>
    </button>
  );
}
