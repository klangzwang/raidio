import React, { useState } from "react";
import type { StripInfo } from "types/types";
import { setStripGain, setStripMute } from "listener/Events";

interface StripCardProps {
  strip: StripInfo;
  onUpdate: () => void;
}

const StripCard: React.FC<StripCardProps> = ({ strip, onUpdate }) => {
  const [loading, setLoading] = useState(false);

  const handleGainChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const gain = parseFloat(e.target.value);
    try {
      setLoading(true);
      await setStripGain(strip.index, gain);
      onUpdate();
    } catch (err) {
      console.error("Gain change error:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleMuteToggle = async () => {
    try {
      setLoading(true);
      await setStripMute(strip.index, !strip.mute);
      onUpdate();
    } catch (err) {
      console.error("Mute toggle error:", err);
    } finally {
      setLoading(false);
    }
  };

  const gainPercent = ((strip.gain + 60) / 72) * 100; // -60 to +12 dB

  return (
    <div className={`strip-card ${strip.mute ? "muted" : ""} ${loading ? "loading" : ""}`}>
      <div className="strip-header">
        <span className="strip-label">{strip.label || `Input ${strip.index + 1}`}</span>
        <span className="strip-index">#{strip.index + 1}</span>
      </div>

      <div className="gain-section">
        <div className="gain-display">
          <span className="gain-value">{strip.gain.toFixed(1)}</span>
          <span className="gain-unit">dB</span>
        </div>
        <div className="gain-bar-wrapper">
          <div className="gain-bar" style={{ width: `${gainPercent}%` }} />
        </div>
        <input
          type="range"
          min="-60"
          max="12"
          step="0.1"
          value={strip.gain}
          onChange={handleGainChange}
          className="gain-slider"
        />
      </div>

      <div className="strip-controls">
        <button
          onClick={handleMuteToggle}
          className={`btn-control ${strip.mute ? "active-mute" : ""}`}
          title="Mute"
        >
          {strip.mute ? "🔇" : "🔊"}
        </button>
        <div className={`indicator ${strip.solo ? "active" : ""}`} title="Solo">S</div>
        <div className={`indicator ${strip.mono ? "active" : ""}`} title="Mono">M</div>
      </div>

      <div className="bus-routing">
        {[strip.a1, strip.a2, strip.a3].map((active, i) => (
          <span key={`a${i}`} className={`route-badge ${active ? "active" : ""}`}>
            A{i + 1}
          </span>
        ))}
        {[strip.b1, strip.b2].map((active, i) => (
          <span key={`b${i}`} className={`route-badge ${active ? "active" : ""}`}>
            B{i + 1}
          </span>
        ))}
      </div>
    </div>
  );
};

export default StripCard;
