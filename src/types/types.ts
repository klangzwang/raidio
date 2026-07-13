export interface VoiceMeeterType {
  id: number;
  name: string;
}

export interface StripInfo {
  index: number;
  label: string;
  gain: number;
  mute: boolean;
  solo: boolean;
  mono: boolean;
  a1: boolean;
  a2: boolean;
  a3: boolean;
  b1: boolean;
  b2: boolean;
}

export interface BusInfo {
  index: number;
  label: string;
  gain: number;
  mute: boolean;
  mono: boolean;
  eq: boolean;
}

export interface VoiceMeeterState {
  connected: boolean;
  voicemeeter_type: VoiceMeeterType;
  version: string;
  strips: StripInfo[];
  buses: BusInfo[];
  is_dirty: boolean;
}

export interface VoiceMeeterError {
  message: string;
}
