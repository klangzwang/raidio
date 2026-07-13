import { useCallback, useEffect, useRef, useState } from "react";

interface XYPadProps {
  label?: string;
  x: number;
  y: number;
  size?: number;
  onChange: (x: number, y: number) => void;
  xLabel?: string;
  yLabel?: string;
}

export function XYPad({ label, x, y, size = 110, onChange, xLabel = "X", yLabel = "Y" }: XYPadProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [dragging, setDragging] = useState(false);

  const updateFromEvent = useCallback(
    (clientX: number, clientY: number) => {
      if (!ref.current) return;
      const rect = ref.current.getBoundingClientRect();
      const nx = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
      const ny = Math.min(1, Math.max(0, 1 - (clientY - rect.top) / rect.height));
      onChange(nx, ny);
    },
    [onChange]
  );

  useEffect(() => {
    if (!dragging) return;
    const move = (e: PointerEvent) => updateFromEvent(e.clientX, e.clientY);
    const up = () => setDragging(false);
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
    };
  }, [dragging, updateFromEvent]);

  return (
    <div className="flex flex-col items-center gap-1.5 select-none">
      {label && (
        <span className="text-[10px] uppercase tracking-wide text-(--color-live-text-dim) font-medium">
          {label}
        </span>
      )}
      <div
        ref={ref}
        className="relative rounded-sm cursor-crosshair"
        style={{
          width: size,
          height: size,
          background:
            "radial-gradient(circle at 50% 50%, var(--color-live-surface), var(--color-live-surface-inset))",
          border: "1px solid var(--color-live-border-light)",
        }}
        onPointerDown={(e) => {
          (e.target as HTMLElement).setPointerCapture(e.pointerId);
          setDragging(true);
          updateFromEvent(e.clientX, e.clientY);
        }}
      >
        {/* gridlines */}
        <div className="absolute left-1/2 top-0 bottom-0 w-px bg-(--color-live-border)" />
        <div className="absolute top-1/2 left-0 right-0 h-px bg-(--color-live-border)" />
        {/* cursor dot */}
        <div
          className="absolute w-2.5 h-2.5 rounded-full -translate-x-1/2 -translate-y-1/2"
          style={{
            left: `${x * 100}%`,
            top: `${(1 - y) * 100}%`,
            background: "var(--color-live-accent)",
            boxShadow: dragging ? "0 0 8px var(--color-live-accent-glow)" : "0 0 4px rgba(255,148,22,0.4)",
          }}
        />
      </div>
      <div className="flex gap-3 text-[10px] font-mono text-(--color-live-text-faint)">
        <span>{xLabel}: {Math.round(x * 100)}</span>
        <span>{yLabel}: {Math.round(y * 100)}</span>
      </div>
    </div>
  );
}
