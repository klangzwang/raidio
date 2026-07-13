import { useEffect, useRef, useState } from "react";

interface SelectProps {
  label?: string;
  options: string[];
  value: number;
  onChange: (index: number) => void;
  width?: number;
}

export function Select({ label, options, value, onChange, width = 120 }: SelectProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  return (
    <div className="flex flex-col gap-1 select-none" ref={ref} style={{ width }}>
      {label && (
        <span className="text-[10px] uppercase tracking-wide text-(--color-live-text-dim) font-medium">
          {label}
        </span>
      )}
      <div className="relative">
        <button
          onClick={() => setOpen((o) => !o)}
          className="w-full h-6 px-2 rounded-sm border text-[11px] flex items-center justify-between
                     bg-(--color-live-surface-inset) border-(--color-live-border-light) text-(--color-live-text)"
        >
          <span className="truncate">{options[value]}</span>
          <svg width="8" height="8" viewBox="0 0 8 8" className="ml-1 flex-shrink-0">
            <path d="M1 2.5 L4 5.5 L7 2.5" stroke="currentColor" strokeWidth="1.2" fill="none" />
          </svg>
        </button>
        {open && (
          <div
            className="absolute left-0 right-0 mt-0.5 z-20 rounded-sm border shadow-lg overflow-hidden"
            style={{
              background: "var(--color-live-panel)",
              borderColor: "var(--color-live-border-light)",
              boxShadow: "0 4px 12px rgba(0,0,0,0.5)",
            }}
          >
            {options.map((opt, i) => (
              <button
                key={opt}
                onClick={() => {
                  onChange(i);
                  setOpen(false);
                }}
                className="w-full text-left px-2 py-1 text-[11px] transition-colors"
                style={{
                  background: i === value ? "var(--color-live-accent)" : "transparent",
                  color: i === value ? "#1a1a1a" : "var(--color-live-text)",
                }}
                onMouseEnter={(e) => {
                  if (i !== value) e.currentTarget.style.background = "var(--color-live-surface-raised)";
                }}
                onMouseLeave={(e) => {
                  if (i !== value) e.currentTarget.style.background = "transparent";
                }}
              >
                {opt}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
