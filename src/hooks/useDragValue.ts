import { useCallback, useEffect, useRef, useState } from "react";

interface UseDragValueOptions {
  value: number;
  min: number;
  max: number;
  step?: number;
  sensitivity?: number; // pixels needed to traverse full range
  onChange: (value: number) => void;
  onChangeEnd?: () => void;
}

/**
 * Mirrors Ableton's own interaction model for knobs & faders:
 * click and drag vertically (fine-grained), no click-to-jump.
 * Hold Shift for fine adjustment, double-click resets is left to the caller.
 */
export function useDragValue({
  value,
  min,
  max,
  step = 0,
  sensitivity = 160,
  onChange,
  onChangeEnd,
}: UseDragValueOptions) {
  const [dragging, setDragging] = useState(false);
  const startY = useRef(0);
  const startValue = useRef(value);
  const range = max - min;

  const quantize = useCallback(
    (v: number) => {
      if (!step) return Math.min(max, Math.max(min, v));
      const snapped = Math.round((v - min) / step) * step + min;
      return Math.min(max, Math.max(min, snapped));
    },
    [min, max, step]
  );

  const handlePointerDown = useCallback(
    (e: React.PointerEvent) => {
      e.preventDefault();
      (e.target as HTMLElement).setPointerCapture(e.pointerId);
      startY.current = e.clientY;
      startValue.current = value;
      setDragging(true);
    },
    [value]
  );

  useEffect(() => {
    if (!dragging) return;

    const handleMove = (e: PointerEvent) => {
      const deltaY = startY.current - e.clientY;
      const fineMode = e.shiftKey ? 4 : 1;
      const delta = (deltaY / (sensitivity * fineMode)) * range;
      onChange(quantize(startValue.current + delta));
    };
    const handleUp = () => {
      setDragging(false);
      onChangeEnd?.();
    };

    window.addEventListener("pointermove", handleMove);
    window.addEventListener("pointerup", handleUp);
    return () => {
      window.removeEventListener("pointermove", handleMove);
      window.removeEventListener("pointerup", handleUp);
    };
  }, [dragging, sensitivity, range, onChange, onChangeEnd, quantize]);

  return { dragging, handlePointerDown };
}
