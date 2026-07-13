import { ChannelStrip } from "./ChannelStrip";
import { useState } from "react";
import { Fader } from "../controls/Fader";
import { Meter } from "../controls/Meter";
import { Knob } from "../controls/Knob";

const TRACKS = [
  { name: "Kick", color: "var(--color-live-chip-1)" },
  { name: "Bass", color: "var(--color-live-chip-2)" },
  { name: "Synth Lead", color: "var(--color-live-chip-4)" },
  { name: "Pad", color: "var(--color-live-chip-6)" },
  { name: "FX Send", color: "var(--color-live-chip-7)" },
];

export function MixerPanel() {
  const [masterVol, setMasterVol] = useState(0);
  const [masterPan, setMasterPan] = useState(0.5);

  return (
    <div className="flex gap-2 items-start">
      {TRACKS.map((t) => (
        <ChannelStrip key={t.name} name={t.name} color={t.color} />
      ))}
      <div
        className="flex flex-col items-center gap-2 px-2.5 py-3 rounded-sm w-[88px]"
        style={{ background: "var(--color-live-surface-raised)", border: "1px solid var(--color-live-border-light)" }}
      >
        <div className="w-full h-1 rounded-full bg-(--color-live-accent)" />
        <span className="text-[11px] font-semibold text-(--color-live-text)">Master</span>
        <Knob label="Pan" value={masterPan} defaultValue={0.5} bipolar size="sm" onChange={setMasterPan}
          formatValue={(v) => {
            const c = (v - 0.5) * 2;
            return Math.abs(c) < 0.02 ? "C" : c > 0 ? `${Math.round(c * 50)}R` : `${Math.round(-c * 50)}L`;
          }}
        />
        <div className="flex gap-1.5 items-end">
          <Fader value={masterVol} min={-60} max={6} defaultValue={0} height={110} showScale={false} onChange={setMasterVol} />
          <Meter height={110} />
          <Meter height={110} />
        </div>
      </div>
    </div>
  );
}
