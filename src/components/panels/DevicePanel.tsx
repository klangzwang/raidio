import { useState } from "react";
import { Knob } from "../controls/Knob";
import { XYPad } from "../controls/XYPad";
import { PowerButton, RadioGroup } from "../controls/Buttons";
import { Select } from "../controls/Select";

export function DevicePanel() {
  const [on, setOn] = useState(true);
  const [filterType, setFilterType] = useState(0);
  const [freq, setFreq] = useState(0.5);
  const [res, setRes] = useState(0.3);
  const [drive, setDrive] = useState(0.2);
  const [mix, setMix] = useState(1);
  const [lfoRate, setLfoRate] = useState(0.4);
  const [lfoAmt, setLfoAmt] = useState(0.3);
  const [xy, setXy] = useState({ x: 0.5, y: 0.5 });
  const [routing, setRouting] = useState(0);

  return (
    <div
      className="rounded-sm overflow-hidden w-fit"
      style={{ border: "1px solid var(--color-live-border)" }}
    >
      {/* device header */}
      <div
        className="flex items-center gap-2 px-3 py-1.5"
        style={{ background: "var(--color-live-chip-6)", opacity: on ? 1 : 0.5 }}
      >
        <PowerButton active={on} onToggle={() => setOn((o) => !o)} />
        <span className="text-[12px] font-semibold text-[#16181a]">Auto Filter</span>
        <div className="ml-auto">
          <Select options={["8-bit", "16-bit", "24-bit"]} value={routing} onChange={setRouting} width={80} />
        </div>
      </div>

      {/* device body */}
      <div
        className="flex gap-5 px-4 py-4"
        style={{ background: "var(--color-live-panel)", opacity: on ? 1 : 0.45 }}
      >
        <div className="flex flex-col gap-2">
          <span className="text-[10px] uppercase tracking-wide text-(--color-live-text-dim) font-medium">
            Filter Type
          </span>
          <RadioGroup options={["LP", "HP", "BP", "Notch"]} value={filterType} onChange={setFilterType} />
          <div className="flex gap-4 mt-1">
            <Knob label="Freq" value={freq} defaultValue={0.5} onChange={setFreq}
              formatValue={(v) => `${Math.round(20 * Math.pow(1000, v))} Hz`} />
            <Knob label="Res" value={res} defaultValue={0.3} onChange={setRes}
              formatValue={(v) => `${Math.round(v * 100)}%`} />
            <Knob label="Drive" value={drive} defaultValue={0} onChange={setDrive}
              formatValue={(v) => `${(v * 24).toFixed(1)} dB`} />
          </div>
        </div>

        <div className="w-px bg-(--color-live-border)" />

        <div className="flex flex-col gap-2 items-center">
          <span className="text-[10px] uppercase tracking-wide text-(--color-live-text-dim) font-medium self-start">
            LFO
          </span>
          <div className="flex gap-4">
            <Knob label="Rate" value={lfoRate} defaultValue={0.4} size="sm" onChange={setLfoRate}
              formatValue={(v) => `${(v * 16).toFixed(2)} Hz`} />
            <Knob label="Amount" value={lfoAmt} defaultValue={0} size="sm" onChange={setLfoAmt}
              formatValue={(v) => `${Math.round(v * 100)}%`} />
          </div>
        </div>

        <div className="w-px bg-(--color-live-border)" />

        <div className="flex flex-col gap-2 items-center">
          <XYPad label="Filter Pad" x={xy.x} y={xy.y} onChange={(x, y) => setXy({ x, y })}
            xLabel="Freq" yLabel="Res" />
        </div>

        <div className="w-px bg-(--color-live-border)" />

        <div className="flex flex-col items-center justify-center">
          <Knob label="Dry/Wet" value={mix} defaultValue={1} onChange={setMix}
            formatValue={(v) => `${Math.round(v * 100)}%`} />
        </div>
      </div>
    </div>
  );
}
