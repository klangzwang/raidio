import { useEffect, useRef, useState } from "react";

interface MeterProps {
  height?: number;
  active?: boolean; // simulate live signal
}

// Live's meter: green -> yellow -> red zones, segmented, vertical
export function Meter({ height = 140, active = true }: MeterProps) {
  const [level, setLevel] = useState(0.3);
  const [peak, setPeak] = useState(0.3);
  const raf = useRef<number>(0);

  useEffect(() => {
    if (!active) {
      setLevel(0);
      return;
    }
    let t = 0;
    const tick = () => {
      t += 0.06;
      const noise = Math.random() * 0.15;
      const next = Math.max(0, Math.min(1, 0.45 + Math.sin(t) * 0.3 + noise - 0.075));
      setLevel(next);
      setPeak((p) => (next > p ? next : Math.max(0, p - 0.01)));
      raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf.current);
  }, [active]);

  const segments = 24;
  const filledCount = Math.round(level * segments);
  const peakSegment = Math.round(peak * segments);

  return (
    <div
      className="relative rounded-[2px] overflow-hidden flex flex-col-reverse gap-[1.5px] p-[2px]"
      style={{
        width: 8,
        height,
        background: "var(--color-live-surface-inset)",
        border: "1px solid var(--color-live-border)",
      }}
    >
      {Array.from({ length: segments }).map((_, i) => {
        const filled = i < filledCount;
        const isPeak = i === peakSegment - 1;
        let color = "var(--color-live-border-light)";
        if (filled || isPeak) {
          if (i > segments * 0.88) color = "var(--color-live-record)";
          else if (i > segments * 0.7) color = "var(--color-live-chip-3)";
          else color = "#7ed957";
        }
        return (
          <div
            key={i}
            className="w-full rounded-[1px]"
            style={{
              height: `${100 / segments}%`,
              background: color,
              opacity: filled || isPeak ? 1 : 0.25,
            }}
          />
        );
      })}
    </div>
  );
}
