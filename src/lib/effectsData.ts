import { AudioEffect } from '../types/types';

export const AUDIO_EFFECTS: AudioEffect[] = [
  {
    id: 'bypass',
    name: 'Normal (Bypass)',
    germanName: 'Standard Stimme',
    description: 'Unveränderter Original-Mikrofonsound ohne Effekte',
    iconName: 'Mic',
    category: 'pitch',
    color: 'emerald',
  },
  {
    id: 'robot',
    name: 'Robot / Ringmodulator',
    germanName: 'Roboter Stimme',
    description: 'Metallischer Sci-Fi-Robotereffekt durch Ringmodulation',
    iconName: 'Bot',
    category: 'modulation',
    color: 'cyan',
    params: {
      frequency: { label: 'Modulationsfrequenz', value: 65, min: 20, max: 200, step: 1, unit: 'Hz' },
      mix: { label: 'Effekt-Anteil', value: 90, min: 0, max: 100, step: 1, unit: '%' }
    }
  },
  {
    id: 'monster',
    name: 'Monster / Deep Voice',
    germanName: 'Monster & Tiefe Stimme',
    description: 'Dunkle, tiefe und bedrohliche Monsterstimme',
    iconName: 'Skull',
    category: 'pitch',
    color: 'purple',
    params: {
      pitchShift: { label: 'Tonhöhe (Tief)', value: 50, min: 20, max: 100, step: 1, unit: '%' },
      subBass: { label: 'Bass-Booster', value: 70, min: 0, max: 100, step: 1, unit: '%' }
    }
  },
  {
    id: 'alien',
    name: 'Alien / Chipmunk',
    germanName: 'Alien & Hohe Stimme',
    description: 'Hohe, helle Ausserirdischen-Stimme mit Tremolo-Vibrato',
    iconName: 'Zap',
    category: 'pitch',
    color: 'amber',
    params: {
      pitch: { label: 'Tonhöhe (Hoch)', value: 80, min: 50, max: 100, step: 1, unit: '%' },
      wobble: { label: 'Vibrato-Tempo', value: 6, min: 1, max: 15, step: 0.5, unit: 'Hz' }
    }
  },
  {
    id: 'telephone',
    name: 'Telefon / Megafon',
    germanName: 'Old-School Telefon',
    description: 'Telefon- & Megafonsound mit beschnittenen Frequenzen',
    iconName: 'PhoneCall',
    category: 'filter',
    color: 'yellow',
    params: {
      lowCut: { label: 'Bässe filtern', value: 500, min: 100, max: 1000, step: 10, unit: 'Hz' },
      highCut: { label: 'Höhen filtern', value: 3000, min: 1500, max: 6000, step: 100, unit: 'Hz' },
      drive: { label: 'Verzerrung', value: 30, min: 0, max: 100, step: 1, unit: '%' }
    }
  },
  {
    id: 'delay',
    name: 'Space Echo / Delay',
    germanName: 'Weltraum-Echo',
    description: 'Rhythmisches Echo mit einstellbarem Feedback',
    iconName: 'Radio',
    category: 'time',
    color: 'blue',
    params: {
      delayTime: { label: 'Echo-Zeit', value: 320, min: 50, max: 1000, step: 10, unit: 'ms' },
      feedback: { label: 'Wiederholungen', value: 45, min: 0, max: 85, step: 1, unit: '%' },
      mix: { label: 'Echo-Lautstärke', value: 50, min: 0, max: 100, step: 1, unit: '%' }
    }
  },
  {
    id: 'reverb',
    name: 'Kathedrale / Reverb',
    germanName: 'Kathedralen-Hall',
    description: 'Großer, räumlicher Hall wie in einer imposanten Kirche',
    iconName: 'Landmark',
    category: 'time',
    color: 'indigo',
    params: {
      decay: { label: 'Nachhallzeit', value: 2.5, min: 0.5, max: 6.0, step: 0.1, unit: 's' },
      mix: { label: 'Hall-Anteil', value: 60, min: 0, max: 100, step: 1, unit: '%' }
    }
  },
  {
    id: 'distortion',
    name: 'Overdrive / Distortion',
    germanName: 'Verzerrer & Megafon',
    description: 'Rauhe, aggressive Rock-Stimmverzerrung',
    iconName: 'Flame',
    category: 'distortion',
    color: 'rose',
    params: {
      drive: { label: 'Verzerrungsgrad', value: 65, min: 1, max: 100, step: 1, unit: '%' },
      tone: { label: 'Klangfarbe', value: 2500, min: 800, max: 8000, step: 100, unit: 'Hz' }
    }
  },
  {
    id: 'flanger',
    name: 'Flanger / Phaser',
    germanName: 'Düsenjet-Flanger',
    description: 'Schwebender, psychedelischer Welleneffekt',
    iconName: 'Waves',
    category: 'modulation',
    color: 'violet',
    params: {
      speed: { label: 'Geschwindigkeit', value: 0.5, min: 0.1, max: 5.0, step: 0.1, unit: 'Hz' },
      depth: { label: 'Effekttiefe', value: 70, min: 0, max: 100, step: 1, unit: '%' }
    }
  },
  {
    id: 'tremolo',
    name: 'Tremolo / Pulsieren',
    germanName: 'Pulsierende Stimme',
    description: 'Rhythmisches An- und Abschwellen der Lautstärke',
    iconName: 'Activity',
    category: 'modulation',
    color: 'teal',
    params: {
      rate: { label: 'Puls-Tempo', value: 6, min: 1, max: 20, step: 0.5, unit: 'Hz' },
      depth: { label: 'Modulationstiefe', value: 80, min: 0, max: 100, step: 1, unit: '%' }
    }
  }
];
