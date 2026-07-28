import React from 'react';
import {
  Mic,
  Bot,
  Skull,
  Zap,
  PhoneCall,
  Radio,
  Landmark,
  Flame,
  Waves,
  Activity,
  CheckCircle2,
  Sliders,
} from 'lucide-react';
import { AudioEffect } from '../../types/types';

interface EffectToggleButtonProps {
  effect: AudioEffect;
  isActive: boolean;
  onSelect: (effectId: string) => void;
  onOpenSettings?: (effect: AudioEffect) => void;
}

const ICON_MAP: Record<string, React.ElementType> = {
  Mic,
  Bot,
  Skull,
  Zap,
  PhoneCall,
  Radio,
  Landmark,
  Flame,
  Waves,
  Activity,
};

export const EffectToggleButton: React.FC<EffectToggleButtonProps> = ({
  effect,
  isActive,
  onSelect,
  onOpenSettings,
}) => {
  const IconComponent = ICON_MAP[effect.iconName] || Mic;

  // Custom accent color mappings for active state
  const colorStyles: Record<string, { activeBorder: string; activeBg: string; activeGlow: string; iconColor: string }> = {
    emerald: {
      activeBorder: 'border-emerald-500',
      activeBg: 'bg-emerald-950/40',
      activeGlow: 'shadow-emerald-950/50 ring-2 ring-emerald-500/40',
      iconColor: 'text-emerald-400',
    },
    cyan: {
      activeBorder: 'border-cyan-500',
      activeBg: 'bg-cyan-950/40',
      activeGlow: 'shadow-cyan-950/50 ring-2 ring-cyan-500/40',
      iconColor: 'text-cyan-400',
    },
    purple: {
      activeBorder: 'border-purple-500',
      activeBg: 'bg-purple-950/40',
      activeGlow: 'shadow-purple-950/50 ring-2 ring-purple-500/40',
      iconColor: 'text-purple-400',
    },
    amber: {
      activeBorder: 'border-amber-500',
      activeBg: 'bg-amber-950/40',
      activeGlow: 'shadow-amber-950/50 ring-2 ring-amber-500/40',
      iconColor: 'text-amber-400',
    },
    yellow: {
      activeBorder: 'border-yellow-500',
      activeBg: 'bg-yellow-950/40',
      activeGlow: 'shadow-yellow-950/50 ring-2 ring-yellow-500/40',
      iconColor: 'text-yellow-400',
    },
    blue: {
      activeBorder: 'border-blue-500',
      activeBg: 'bg-blue-950/40',
      activeGlow: 'shadow-blue-950/50 ring-2 ring-blue-500/40',
      iconColor: 'text-blue-400',
    },
    indigo: {
      activeBorder: 'border-indigo-500',
      activeBg: 'bg-indigo-950/40',
      activeGlow: 'shadow-indigo-950/50 ring-2 ring-indigo-500/40',
      iconColor: 'text-indigo-400',
    },
    rose: {
      activeBorder: 'border-rose-500',
      activeBg: 'bg-rose-950/40',
      activeGlow: 'shadow-rose-950/50 ring-2 ring-rose-500/40',
      iconColor: 'text-rose-400',
    },
    violet: {
      activeBorder: 'border-violet-500',
      activeBg: 'bg-violet-950/40',
      activeGlow: 'shadow-violet-950/50 ring-2 ring-violet-500/40',
      iconColor: 'text-violet-400',
    },
    teal: {
      activeBorder: 'border-teal-500',
      activeBg: 'bg-teal-950/40',
      activeGlow: 'shadow-teal-950/50 ring-2 ring-teal-500/40',
      iconColor: 'text-teal-400',
    },
  };

  const currentTheme = colorStyles[effect.color] || colorStyles.indigo;

  return (
    <div
      onClick={() => onSelect(effect.id)}
      className={`group relative flex flex-col justify-between p-4 rounded-2xl cursor-pointer transition-all duration-200 select-none border text-left ${isActive
          ? `${currentTheme.activeBg} ${currentTheme.activeBorder} ${currentTheme.activeGlow} shadow-lg scale-[1.02]`
          : 'bg-zinc-900/90 border-zinc-800 hover:border-zinc-700 hover:bg-zinc-800/60 shadow-md'
        }`}
    >
      {/* Top Header Row */}
      <div className="flex items-center justify-between gap-2 mb-3">
        <div
          className={`p-2.5 rounded-xl transition-colors ${isActive
              ? 'bg-zinc-950 text-white shadow-inner'
              : 'bg-zinc-800/80 text-zinc-400 group-hover:text-zinc-200 group-hover:bg-zinc-800'
            }`}
        >
          <IconComponent className={`w-5 h-5 ${isActive ? currentTheme.iconColor : ''}`} />
        </div>

        <div className="flex items-center gap-1.5">
          {/* Active Radio Badge */}
          {isActive ? (
            <span className="flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1 rounded-full bg-zinc-900 border border-zinc-700 text-zinc-100 shadow-sm">
              <CheckCircle2 className={`w-3.5 h-3.5 ${currentTheme.iconColor}`} />
              AKTIV
            </span>
          ) : (
            <span className="w-4 h-4 rounded-full border border-zinc-700 group-hover:border-zinc-500 transition-colors" />
          )}

          {/* Quick Param Adjust Button */}
          {isActive && effect.params && onOpenSettings && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onOpenSettings(effect);
              }}
              className="p-1 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-300 transition-colors"
              title="Parameter anpassen"
            >
              <Sliders className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Main Content */}
      <div>
        <h3 className="text-base font-bold text-zinc-100 mb-1 group-hover:text-white">
          {effect.germanName}
        </h3>
        <p className="text-xs text-zinc-400 line-clamp-2 leading-relaxed">
          {effect.description}
        </p>
      </div>
    </div>
  );
};
