import React from 'react';
import { Sliders, RotateCcw } from 'lucide-react';
import { AudioEffect } from '../../types/types';
import { audioEngine } from '../../lib/audioEngine';

interface EffectControlsProps {
  effect: AudioEffect;
  onParamChange: (effectId: string, paramKey: string, value: number) => void;
}

export const EffectControls: React.FC<EffectControlsProps> = ({
  effect,
  onParamChange,
}) => {
  if (!effect.params || Object.keys(effect.params).length === 0) {
    return (
      <div className="bg-zinc-900/90 border border-zinc-800 rounded-2xl p-5 text-center text-zinc-400 text-sm">
        <p className="text-zinc-300 font-medium mb-1">{effect.germanName}</p>
        <p className="text-xs text-zinc-500">
          Dieser Effekt benötigt keine manuellen Regler. Der Sound wird direkt als Reinsignal durchgeschaltet.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-zinc-900/90 border border-zinc-800 rounded-2xl p-5 shadow-xl">
      <div className="flex items-center justify-between mb-4 border-b border-zinc-800/80 pb-3">
        <div className="flex items-center gap-2">
          <Sliders className="w-4 h-4 text-indigo-400" />
          <h2 className="text-sm font-bold text-zinc-200">
            Feineinstellungen: <span className="text-indigo-300">{effect.germanName}</span>
          </h2>
        </div>
        <button
          onClick={() => {
            if (effect.params) {
              Object.entries(effect.params).forEach(([pKey, pVal]) => {
                onParamChange(effect.id, pKey, pVal.value);
              });
            }
          }}
          className="flex items-center gap-1 text-xs text-zinc-400 hover:text-zinc-200 transition-colors"
          title="Zurücksetzen auf Standardwerte"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Standard</span>
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {Object.entries(effect.params).map(([paramKey, pConfig]) => {
          const currentValue = audioEngine.getParamValue(effect.id, paramKey);

          return (
            <div key={paramKey} className="bg-zinc-950/60 p-3.5 rounded-xl border border-zinc-800/80">
              <div className="flex items-center justify-between text-xs mb-2">
                <label className="font-medium text-zinc-300">{pConfig.label}</label>
                <span className="font-mono text-indigo-300 font-semibold bg-indigo-950/60 border border-indigo-900/80 px-2 py-0.5 rounded">
                  {currentValue} {pConfig.unit || ''}
                </span>
              </div>
              <input
                type="range"
                min={pConfig.min}
                max={pConfig.max}
                step={pConfig.step}
                value={currentValue}
                onChange={(e) => onParamChange(effect.id, paramKey, parseFloat(e.target.value))}
                className="w-full h-2 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-indigo-500 hover:accent-indigo-400"
              />
              <div className="flex justify-between text-[10px] text-zinc-500 mt-1 font-mono">
                <span>{pConfig.min}</span>
                <span>{pConfig.max}</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
