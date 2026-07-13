import { useState } from "react";
import { useDragValue } from "../../hooks/useDragValue";

interface HSliderProps {
  label: string;
  value: number;
  min?: number;
  max?: number;
  step?: number;
  unit?: string;
  width?: number;
  formatValue?: (value: number) => string;
  onChange: (value: number) => void;
}

export function HSlider({
  label,
  value,
  min = 0,
  max = 1,
  step = 0,
  unit = "",
  width = 140,
  formatValue,
  onChange,
}: HSliderProps) {
  const [hover, setHover] = useState(false);
  const { dragging, handlePointerDown } = useDragValue({
    value,
    min,
    max,
    step,
    sensitivity: width * 1.1,
    onChange,
  });

  const normalized = (value - min) / (max - min);
  const displayValue = formatValue ? formatValue(value) : `${Math.round(value * 100) / 100}${unit}`;

  return (
    <div className="flex flex-col gap-1 select-none" style={{ width }}>
      <div className="flex items-center justify-between">
        <span className="text-[10px] uppercase tracking-wide text-(--color-live-text-dim) font-medium">
          {label}
        </span>
        <span
          className={`text-[10px] font-mono ${
            dragging ? "text-(--color-live-accent)" : "text-(--color-live-text-faint)"
          }`}
        >
          {displayValue}
        </span>
      </div>
      <div
        className="relative h-4 rounded-sm cursor-pointer"
        style={{
          background: "var(--color-live-surface-inset)",
          border: "1px solid var(--color-live-border)",
        }}
        onPointerDown={handlePointerDown}
        onMouseEnter={() => setHover(true)}
        onMouseLeave={() => setHover(false)}
        role="slider"
        aria-label={label}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={value}
      >
        <div
          className="absolute top-0 left-0 h-full rounded-sm"
          style={{
            width: `${normalized * 100}%`,
            background: hover || dragging ? "var(--color-live-accent)" : "var(--color-live-accent-dim)",
            transition: "background 120ms ease",
          }}
        />
        <div
          className="absolute top-0 h-full w-[2px] -translate-x-1/2"
          style={{
            left: `${normalized * 100}%`,
            background: "var(--color-live-text)",
            opacity: hover || dragging ? 1 : 0.6,
          }}
        />
      </div>
    </div>
  );
}
