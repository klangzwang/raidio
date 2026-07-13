import React, { useState } from "react";
import type { BusInfo } from "types/types";
import { setBusGain, setBusMute } from "listener/Events";

interface BusCardProps {
  bus: BusInfo;
  onUpdate: () => void;
}

const BusCard: React.FC<BusCardProps> = ({ bus, onUpdate }) => {
  const [loading, setLoading] = useState(false);

  const handleGainChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const gain = parseFloat(e.target.value);
    try {
      setLoading(true);
      await setBusGain(bus.index, gain);
      onUpdate();
    } catch (err) {
      console.error("Bus gain error:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleMuteToggle = async () => {
    try {
      setLoading(true);
      await setBusMute(bus.index, !bus.mute);
      onUpdate();
    } catch (err) {
      console.error("Bus mute error:", err);
    } finally {
      setLoading(false);
    }
  };

  const gainPercent = ((bus.gain + 60) / 72) * 100;

  return (
    <div className={`bus-card ${bus.mute ? "muted" : ""} ${loading ? "loading" : ""}`}>
      <div className="strip-header">
        <span className="strip-label">{bus.label || `Bus ${bus.index + 1}`}</span>
        <span className="strip-index bus-index">BUS</span>
      </div>

      <div className="gain-section">
        <div className="gain-display">
          <span className="gain-value">{bus.gain.toFixed(1)}</span>
          <span className="gain-unit">dB</span>
        </div>
        <div className="gain-bar-wrapper">
          <div className="gain-bar bus-gain-bar" style={{ width: `${gainPercent}%` }} />
        </div>
        <input
          type="range"
          min="-60"
          max="12"
          step="0.1"
          value={bus.gain}
          onChange={handleGainChange}
          className="gain-slider"
        />
      </div>

      <div className="strip-controls">
        <button
          onClick={handleMuteToggle}
          className={`btn-control ${bus.mute ? "active-mute" : ""}`}
          title="Mute"
        >
          {bus.mute ? "🔇" : "🔊"}
        </button>
        <div className={`indicator ${bus.mono ? "active" : ""}`} title="Mono">M</div>
        <div className={`indicator ${bus.eq ? "active" : ""}`} title="EQ">EQ</div>
      </div>
    </div>
  );
};

export default BusCard;
