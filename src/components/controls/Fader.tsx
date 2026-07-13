import { useState } from "react";
import { useDragValue } from "../../hooks/useDragValue";

interface FaderProps {
  label?: string;
  value: number;
  min?: number;
  max?: number;
  defaultValue?: number;
  height?: number;
  unit?: string;
  formatValue?: (value: number) => string;
  onChange: (value: number) => void;
  showScale?: boolean;
}

export function Fader({
  label,
  value,
  min = 0,
  max = 1,
  defaultValue,
  height = 140,
  unit = "dB",
  formatValue,
  onChange,
  showScale = true,
}: FaderProps) {
  const [hover, setHover] = useState(false);
  const { dragging, handlePointerDown } = useDragValue({
    value,
    min,
    max,
    sensitivity: height * 1.3,
    onChange,
  });

  const normalized = (value - min) / (max - min);
  const trackHeight = height;
  const capPos = trackHeight - normalized * trackHeight;

  const displayValue = formatValue
    ? formatValue(value)
    : `${value > 0 ? "+" : ""}${Math.round(value * 10) / 10}${unit}`;

  const ticks = [0, 0.25, 0.5, 0.75, 1];

  return (
    <div className="flex flex-col items-center gap-1.5 select-none">
      {label && (
        <span className="text-[10px] uppercase tracking-wide text-(--color-live-text-dim) font-medium">
          {label}
        </span>
      )}
      <div className="flex items-stretch gap-1">
        <div
          className="relative rounded-sm"
          style={{
            width: 22,
            height: trackHeight,
            background: "var(--color-live-surface-inset)",
            border: "1px solid var(--color-live-border)",
          }}
          onDoubleClick={() => defaultValue !== undefined && onChange(defaultValue)}
        >
          {/* fill from bottom to cap */}
          <div
            className="absolute bottom-0 left-0 right-0 rounded-b-sm"
            style={{
              height: trackHeight - capPos,
              background: dragging || hover
                ? "linear-gradient(to top, var(--color-live-accent-dim), var(--color-live-accent))"
                : "linear-gradient(to top, var(--color-live-accent-dim), var(--color-live-accent-dim))",
              opacity: dragging || hover ? 1 : 0.85,
              transition: "opacity 120ms ease",
            }}
          />
          {/* center line for 0dB reference */}
          <div
            className="absolute left-0 right-0 h-px bg-(--color-live-border-light)"
            style={{ top: trackHeight * (1 - (0 - min) / (max - min)) }}
          />
          {/* cap / handle */}
          <div
            className="absolute left-1/2 -translate-x-1/2 cursor-pointer"
            style={{ top: capPos - 7, width: 30, height: 14 }}
            onPointerDown={handlePointerDown}
            onMouseEnter={() => setHover(true)}
            onMouseLeave={() => setHover(false)}
            role="slider"
            aria-label={label ?? "fader"}
            aria-valuemin={min}
            aria-valuemax={max}
            aria-valuenow={value}
          >
            <div
              className="w-full h-full rounded-[2px] border flex items-center justify-center"
              style={{
                background: dragging
                  ? "var(--color-live-accent-dim)"
                  : "linear-gradient(to bottom, var(--color-live-surface-raised), var(--color-live-surface))",
                borderColor: dragging ? "var(--color-live-accent)" : "var(--color-live-border-light)",
              }}
            >
              <div className="w-4 h-px bg-(--color-live-text-faint)" />
            </div>
          </div>
        </div>
        {showScale && (
          <div className="relative" style={{ height: trackHeight, width: 4 }}>
            {ticks.map((t) => (
              <div
                key={t}
                className="absolute left-0 w-1 h-px bg-(--color-live-border-light)"
                style={{ top: trackHeight * (1 - t) }}
              />
            ))}
          </div>
        )}
      </div>
      <span
        className={`text-[10px] font-mono ${
          dragging ? "text-(--color-live-accent)" : "text-(--color-live-text-faint)"
        }`}
      >
        {displayValue}
      </span>
    </div>
  );
}
