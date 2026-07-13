import { useState } from "react";
import { ToggleButton, MomentaryButton } from "../controls/Buttons";
import { HSlider } from "../controls/HSlider";

export function TransportBar() {
  const [playing, setPlaying] = useState(false);
  const [recording, setRecording] = useState(false);
  const [loop, setLoop] = useState(true);
  const [metronome, setMetronome] = useState(false);
  const [bpm, setBpm] = useState(120);

  return (
    <div
      className="flex items-center gap-3 px-3 py-2 rounded-sm"
      style={{ background: "var(--color-live-panel)", border: "1px solid var(--color-live-border)" }}
    >
      <div className="flex gap-1">
        <MomentaryButton label="⏮" width={32} />
        <ToggleButton
          label={playing ? "⏸" : "▶"}
          active={playing}
          onToggle={() => setPlaying((p) => !p)}
          width={32}
        />
        <MomentaryButton label="⏹" onTrigger={() => setPlaying(false)} width={32} />
        <ToggleButton
          label="⏺"
          active={recording}
          onToggle={() => setRecording((r) => !r)}
          variant="record"
          width={32}
        />
      </div>

      <div className="w-px h-5 bg-(--color-live-border-light)" />

      <ToggleButton label="Loop" active={loop} onToggle={() => setLoop((l) => !l)} width={54} />
      <ToggleButton label="Click" active={metronome} onToggle={() => setMetronome((m) => !m)} width={54} />

      <div className="w-px h-5 bg-(--color-live-border-light)" />

      <div className="flex items-center gap-2">
        <span className="text-[10px] uppercase tracking-wide text-(--color-live-text-dim) font-medium">
          Tempo
        </span>
        <input
          type="text"
          value={bpm.toFixed(2)}
          onChange={(e) => {
            const v = parseFloat(e.target.value);
            if (!Number.isNaN(v)) setBpm(v);
          }}
          className="w-16 h-6 px-1.5 rounded-sm text-[12px] font-mono text-center
                     bg-(--color-live-surface-inset) border border-(--color-live-border-light) text-(--color-live-accent)"
        />
      </div>

      <div className="w-32">
        <HSlider label="" value={bpm} min={20} max={300} unit=" BPM" onChange={setBpm} width={128} />
      </div>
    </div>
  );
}
