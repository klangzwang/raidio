import React from 'react';
import { Mic, Volume2, AlertTriangle, ShieldCheck } from 'lucide-react';

interface MicSettingsPanelProps {
  inputGain: number;
  onInputGainChange: (gain: number) => void;
  outputVolume: number;
  onOutputVolumeChange: (vol: number) => void;
  isMonitoring: boolean;
  onToggleMonitoring: () => void;
  isMicActive: boolean;
}

export const MicSettingsPanel: React.FC<MicSettingsPanelProps> = ({
  inputGain,
  onInputGainChange,
  outputVolume,
  onOutputVolumeChange,
  isMonitoring,
  onToggleMonitoring,
  isMicActive,
}) => {
  return (
    <div className="bg-zinc-900/90 border border-zinc-800 rounded-2xl p-5 shadow-xl">
      <div className="flex items-center justify-between mb-4 pb-3 border-b border-zinc-800/80">
        <h3 className="text-sm font-bold text-zinc-200 flex items-center gap-2">
          <Mic className="w-4 h-4 text-emerald-400" />
          Mikrofon- & Audio-Pegel
        </h3>
        <span
          className={`text-xs px-2.5 py-0.5 rounded-full font-medium ${
            isMicActive
              ? 'bg-emerald-950 text-emerald-300 border border-emerald-800'
              : 'bg-zinc-800 text-zinc-400'
          }`}
        >
          {isMicActive ? 'Mikrofon Verbunden' : 'Bereit'}
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Input Gain Slider */}
        <div className="bg-zinc-950/60 p-4 rounded-xl border border-zinc-800/80">
          <div className="flex justify-between items-center text-xs mb-2">
            <span className="font-medium text-zinc-300 flex items-center gap-1.5">
              <Mic className="w-3.5 h-3.5 text-zinc-400" />
              Eingangsverstärkung (Gain)
            </span>
            <span className="font-mono text-emerald-400 font-semibold">
              {Math.round(inputGain * 100)}%
            </span>
          </div>
          <input
            type="range"
            min={0}
            max={2}
            step={0.05}
            value={inputGain}
            onChange={(e) => onInputGainChange(parseFloat(e.target.value))}
            className="w-full h-2 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-emerald-500 hover:accent-emerald-400"
          />
        </div>

        {/* Output Volume Slider */}
        <div className="bg-zinc-950/60 p-4 rounded-xl border border-zinc-800/80">
          <div className="flex justify-between items-center text-xs mb-2">
            <span className="font-medium text-zinc-300 flex items-center gap-1.5">
              <Volume2 className="w-3.5 h-3.5 text-zinc-400" />
              Ausgangslautstärke
            </span>
            <span className="font-mono text-indigo-400 font-semibold">
              {Math.round(outputVolume * 100)}%
            </span>
          </div>
          <input
            type="range"
            min={0}
            max={2}
            step={0.05}
            value={outputVolume}
            onChange={(e) => onOutputVolumeChange(parseFloat(e.target.value))}
            className="w-full h-2 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-indigo-500 hover:accent-indigo-400"
          />
        </div>

        {/* Headphone Monitoring Toggle & Feedback Warning */}
        <div className="bg-zinc-950/60 p-4 rounded-xl border border-zinc-800/80 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-zinc-300 flex items-center gap-1.5">
              <Volume2 className="w-3.5 h-3.5 text-amber-400" />
              Direktes Mithören (Monitoring)
            </span>
            <button
              onClick={onToggleMonitoring}
              className={`relative inline-flex h-5 w-10 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                isMonitoring ? 'bg-indigo-600' : 'bg-zinc-800'
              }`}
            >
              <span
                className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow-lg ring-0 transition duration-200 ease-in-out ${
                  isMonitoring ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          <div className="flex items-start gap-2 mt-1 text-[11px] text-zinc-400">
            {isMonitoring ? (
              <p className="text-amber-300/90 leading-tight flex items-start gap-1">
                <AlertTriangle className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                <span>Nutze Kopfhörer, um akustische Rückkopplungen zu vermeiden.</span>
              </p>
            ) : (
              <p className="text-zinc-500 leading-tight flex items-start gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-zinc-400 shrink-0 mt-0.5" />
                <span>Mithören stummgeschaltet. Aktiviere es, um Effekte live im Kopfhörer zu hören.</span>
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
