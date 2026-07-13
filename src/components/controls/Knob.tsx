import { useCallback, useState } from "react";
import { useDragValue } from "../../hooks/useDragValue";

interface KnobProps {
  label: string;
  value: number;
  min?: number;
  max?: number;
  step?: number;
  defaultValue?: number;
  unit?: string;
  size?: "sm" | "md" | "lg";
  bipolar?: boolean; // arc fills from center (e.g. pan) instead of from min
  onChange: (value: number) => void;
  formatValue?: (value: number) => string;
}

const SIZE_MAP = {
  sm: { box: 40, stroke: 3 },
  md: { box: 52, stroke: 3.5 },
  lg: { box: 64, stroke: 4 },
};

const ARC_START = 135; // degrees, matches Live's ~270deg sweep knob
const ARC_SWEEP = 270;

export function Knob({
  label,
  value,
  min = 0,
  max = 1,
  step = 0,
  defaultValue,
  unit = "",
  size = "md",
  bipolar = false,
  onChange,
  formatValue,
}: KnobProps) {
  const [hover, setHover] = useState(false);
  const { dragging, handlePointerDown } = useDragValue({
    value,
    min,
    max,
    step,
    onChange,
  });

  const dims = SIZE_MAP[size];
  const radius = dims.box / 2 - dims.stroke;
  const center = dims.box / 2;

  const normalized = (value - min) / (max - min);
  const angle = ARC_START + normalized * ARC_SWEEP;

  const polarToXY = (deg: number) => {
    const rad = (deg * Math.PI) / 180;
    return {
      x: center + radius * Math.cos(rad),
      y: center + radius * Math.sin(rad),
    };
  };

  const describeArc = (startDeg: number, endDeg: number) => {
    const start = polarToXY(startDeg);
    const end = polarToXY(endDeg);
    const largeArc = endDeg - startDeg > 180 ? 1 : 0;
    return `M ${start.x} ${start.y} A ${radius} ${radius} 0 ${largeArc} 1 ${end.x} ${end.y}`;
  };

  const handleDoubleClick = useCallback(() => {
    if (defaultValue !== undefined) onChange(defaultValue);
  }, [defaultValue, onChange]);

  const dotPos = {
    x: center + (radius - dims.stroke - 2) * Math.cos((angle * Math.PI) / 180),
    y: center + (radius - dims.stroke - 2) * Math.sin((angle * Math.PI) / 180),
  };

  const valueArcStart = bipolar ? ARC_START + ARC_SWEEP / 2 : ARC_START;
  const valueArcEnd = bipolar
    ? angle >= ARC_START + ARC_SWEEP / 2
      ? angle
      : ARC_START + ARC_SWEEP / 2
    : angle;
  const valueArcStartFinal = bipolar && angle < ARC_START + ARC_SWEEP / 2 ? angle : valueArcStart;

  const displayValue = formatValue ? formatValue(value) : `${Math.round(value * 100) / 100}${unit}`;

  return (
    <div className="flex flex-col items-center gap-1.5 select-none">
      <div
        className="relative cursor-pointer"
        style={{ width: dims.box, height: dims.box }}
        onPointerDown={handlePointerDown}
        onDoubleClick={handleDoubleClick}
        onMouseEnter={() => setHover(true)}
        onMouseLeave={() => setHover(false)}
        role="slider"
        aria-label={label}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={value}
      >
        <svg width={dims.box} height={dims.box} className="absolute inset-0 overflow-visible">
          {/* track */}
          <path
            d={describeArc(ARC_START, ARC_START + ARC_SWEEP)}
            fill="none"
            stroke="var(--color-live-surface-inset)"
            strokeWidth={dims.stroke}
            strokeLinecap="round"
          />
          {/* value arc */}
          <path
            d={describeArc(valueArcStartFinal, valueArcEnd)}
            fill="none"
            stroke={dragging || hover ? "var(--color-live-accent-glow)" : "var(--color-live-accent)"}
            strokeWidth={dims.stroke}
            strokeLinecap="round"
          />
        </svg>
        {/* knob body */}
        <div
          className="absolute rounded-full border transition-colors"
          style={{
            inset: dims.stroke + 3,
            background:
              "radial-gradient(circle at 35% 30%, var(--color-live-surface-raised), var(--color-live-surface))",
            borderColor: dragging ? "var(--color-live-accent-dim)" : "var(--color-live-border-light)",
            boxShadow: dragging ? "0 0 0 2px rgba(255,148,22,0.15)" : undefined,
          }}
        >
          <svg width="100%" height="100%" className="absolute inset-0 overflow-visible">
            <line
              x1={center}
              y1={center}
              x2={dotPos.x}
              y2={dotPos.y}
              stroke="var(--color-live-text)"
              strokeWidth={dims.stroke - 1.5}
              strokeLinecap="round"
              transform={`translate(${-dims.stroke - 3}, ${-dims.stroke - 3})`}
            />
          </svg>
        </div>
      </div>
      <div className="flex flex-col items-center leading-tight">
        <span className="text-[10px] uppercase tracking-wide text-(--color-live-text-dim) font-medium">
          {label}
        </span>
        <span
          className={`text-[10px] font-mono ${dragging ? "text-(--color-live-accent)" : "text-(--color-live-text-faint)"
            }`}
        >
          {displayValue}
        </span>
      </div>
    </div>
  );
}
