export type EffectCategory = 'pitch' | 'modulation' | 'filter' | 'time' | 'distortion';

export interface AudioEffect {
  id: string;
  name: string;
  germanName: string;
  description: string;
  iconName: string;
  category: EffectCategory;
  color: string; // Tailwind color class for active state
  params?: {
    [key: string]: {
      label: string;
      value: number;
      min: number;
      max: number;
      step: number;
      unit?: string;
    };
  };
}

export interface AudioEngineState {
  isMicActive: boolean;
  activeEffectId: string;
  inputGain: number;
  outputVolume: number;
  isMonitoring: boolean; // output to speakers
  faustStatus: 'idle' | 'loading' | 'ready' | 'error';
  faustErrorMessage?: string;
}
