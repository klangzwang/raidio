import { useState } from "react";
import { Knob } from "../controls/Knob";
import { Fader } from "../controls/Fader";
import { Meter } from "../controls/Meter";
import { ToggleButton } from "../controls/Buttons";

interface ChannelStripProps {
  name: string;
  color: string;
}

export function ChannelStrip({ name, color }: ChannelStripProps) {
  const [volume, setVolume] = useState(0);
  const [pan, setPan] = useState(0.5);
  const [mute, setMute] = useState(false);
  const [solo, setSolo] = useState(false);
  const [arm, setArm] = useState(false);

  return (
    <div
      className="flex flex-col items-center gap-2 px-2.5 py-3 rounded-sm w-[88px]"
      style={{ background: "var(--color-live-panel)", border: "1px solid var(--color-live-border)" }}
    >
      <div className="w-full h-1 rounded-full" style={{ background: color }} />
      <span className="text-[11px] font-medium text-(--color-live-text) truncate w-full text-center">
        {name}
      </span>

      <Knob label="Pan" value={pan} min={0} max={1} defaultValue={0.5} bipolar size="sm"
        formatValue={(v) => {
          const centered = (v - 0.5) * 2;
          if (Math.abs(centered) < 0.02) return "C";
          return centered > 0 ? `${Math.round(centered * 50)}R` : `${Math.round(-centered * 50)}L`;
        }}
        onChange={setPan}
      />

      <div className="flex gap-1.5 items-end">
        <Fader value={volume} min={-60} max={6} defaultValue={0} height={110} showScale={false} onChange={setVolume} />
        <Meter height={110} active={!mute} />
      </div>

      <div className="flex gap-1 mt-1">
        <ToggleButton label="S" active={solo} onToggle={() => setSolo((s) => !s)} variant="solo" width={26} />
        <ToggleButton label="M" active={mute} onToggle={() => setMute((m) => !m)} variant="mute" width={26} />
      </div>
      <ToggleButton label="●" active={arm} onToggle={() => setArm((a) => !a)} variant="arm" width={58} />
    </div>
  );
}
