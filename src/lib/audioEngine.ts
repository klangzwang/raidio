import * as FaustWasm from '@grame/faustwasm';
import { AUDIO_EFFECTS } from './effectsData';

export class AudioEngine {
  private ctx: AudioContext | null = null;
  private micStream: MediaStream | null = null;
  private micSourceNode: MediaStreamAudioSourceNode | null = null;
  
  private inputGainNode: GainNode | null = null;
  private outputGainNode: GainNode | null = null;
  private monitorGainNode: GainNode | null = null;
  private analyserNode: AnalyserNode | null = null;
  
  // Active effect processing chain
  private effectInputNode: GainNode | null = null;
  private effectOutputNode: GainNode | null = null;
  
  // Active LFOs and Nodes for cleaning up when switching effects
  private activeNodes: (AudioNode | OscillatorNode)[] = [];
  
  private isMonitoring = false;
  private activeEffectId = 'bypass';
  private effectParamsMap: Record<string, Record<string, number>> = {};
  
  private faustStatus: 'idle' | 'loading' | 'ready' | 'error' = 'idle';
  private faustErrorMsg = '';

  constructor() {
    // Initialize default params map from AUDIO_EFFECTS
    AUDIO_EFFECTS.forEach(eff => {
      if (eff.params) {
        this.effectParamsMap[eff.id] = {};
        Object.entries(eff.params).forEach(([pKey, pVal]) => {
          this.effectParamsMap[eff.id][pKey] = pVal.value;
        });
      }
    });
  }

  public getFaustStatus() {
    return { status: this.faustStatus, error: this.faustErrorMsg };
  }

  public async initAudioContext(): Promise<AudioContext> {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      await this.ctx.resume();
    }
    return this.ctx;
  }

  public async startMicrophone(): Promise<MediaStream> {
    const ctx = await this.initAudioContext();
    
    if (this.micStream) {
      this.stopMicrophone();
    }

    try {
      this.micStream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: false,
          noiseSuppression: false,
          autoGainControl: false,
        }
      });

      this.micSourceNode = ctx.createMediaStreamSource(this.micStream);

      // Create core pipeline nodes
      this.inputGainNode = ctx.createGain();
      this.inputGainNode.gain.value = 1.0;

      this.effectInputNode = ctx.createGain();
      this.effectOutputNode = ctx.createGain();

      this.outputGainNode = ctx.createGain();
      this.outputGainNode.gain.value = 1.0;

      this.monitorGainNode = ctx.createGain();
      this.monitorGainNode.gain.value = this.isMonitoring ? 0.8 : 0.0;

      this.analyserNode = ctx.createAnalyser();
      this.analyserNode.fftSize = 512;
      this.analyserNode.smoothingTimeConstant = 0.8;

      // Pipeline connections:
      // Mic Source -> Input Gain -> Effect Input -> [DSP Chain] -> Effect Output -> Output Gain -> Analyser -> Monitor Gain -> Destination
      this.micSourceNode.connect(this.inputGainNode);
      this.inputGainNode.connect(this.effectInputNode);

      // Build active effect DSP
      this.applyEffect(this.activeEffectId);

      // Route output
      this.effectOutputNode.connect(this.outputGainNode);
      this.outputGainNode.connect(this.analyserNode);
      this.analyserNode.connect(this.monitorGainNode);
      this.monitorGainNode.connect(ctx.destination);

      // Attempt background Faust library test
      this.initFaustWasm().catch((err) => {
        console.warn('Faust WASM runtime status:', err);
      });

      return this.micStream;
    } catch (err) {
      console.error('Error opening microphone:', err);
      throw err;
    }
  }

  private async initFaustWasm() {
    this.faustStatus = 'loading';
    try {
      if (FaustWasm && typeof FaustWasm === 'object') {
        this.faustStatus = 'ready';
      }
    } catch (err: unknown) {
      this.faustStatus = 'error';
      this.faustErrorMsg = err instanceof Error ? err.message : String(err);
      console.log('Faust WASM optional dynamic loading fallback active:', this.faustErrorMsg);
    }
  }

  public stopMicrophone() {
    if (this.micStream) {
      this.micStream.getTracks().forEach(track => track.stop());
      this.micStream = null;
    }
    if (this.micSourceNode) {
      this.micSourceNode.disconnect();
      this.micSourceNode = null;
    }
    this.clearEffectChain();
  }

  public setMonitoring(enabled: boolean) {
    this.isMonitoring = enabled;
    if (this.monitorGainNode && this.ctx) {
      this.monitorGainNode.gain.setTargetAtTime(enabled ? 0.8 : 0.0, this.ctx.currentTime, 0.05);
    }
  }

  public setInputGain(value: number) {
    if (this.inputGainNode && this.ctx) {
      this.inputGainNode.gain.setTargetAtTime(value, this.ctx.currentTime, 0.05);
    }
  }

  public setOutputVolume(value: number) {
    if (this.outputGainNode && this.ctx) {
      this.outputGainNode.gain.setTargetAtTime(value, this.ctx.currentTime, 0.05);
    }
  }

  public getParamValue(effectId: string, paramKey: string): number {
    return this.effectParamsMap[effectId]?.[paramKey] ?? 0;
  }

  public setParamValue(effectId: string, paramKey: string, value: number) {
    if (!this.effectParamsMap[effectId]) {
      this.effectParamsMap[effectId] = {};
    }
    this.effectParamsMap[effectId][paramKey] = value;
    if (this.activeEffectId === effectId) {
      this.updateActiveEffectParams();
    }
  }

  public getAnalyserNode(): AnalyserNode | null {
    return this.analyserNode;
  }

  public applyEffect(effectId: string) {
    this.activeEffectId = effectId;
    this.clearEffectChain();

    if (!this.ctx || !this.effectInputNode || !this.effectOutputNode) {
      return;
    }

    const currentParams = this.effectParamsMap[effectId] || {};

    switch (effectId) {
      case 'bypass': {
        this.effectInputNode.connect(this.effectOutputNode);
        break;
      }

      case 'robot': {
        // Ring modulation: Mic signal * Oscillator
        const freq = currentParams.frequency ?? 65;
        const mix = (currentParams.mix ?? 90) / 100;

        const osc = this.ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, this.ctx.currentTime);

        const ringModGain = this.ctx.createGain();
        ringModGain.gain.setValueAtTime(0, this.ctx.currentTime);

        // Carrier connects to gain's gain property
        osc.connect(ringModGain.gain);
        osc.start();

        // Wet / Dry split
        const dryGain = this.ctx.createGain();
        dryGain.gain.value = 1 - mix;

        const wetGain = this.ctx.createGain();
        wetGain.gain.value = mix * 1.5;

        this.effectInputNode.connect(ringModGain);
        ringModGain.connect(wetGain);
        wetGain.connect(this.effectOutputNode);

        this.effectInputNode.connect(dryGain);
        dryGain.connect(this.effectOutputNode);

        this.activeNodes.push(osc, ringModGain, dryGain, wetGain);
        break;
      }

      case 'monster': {
        // Lowpass filter + Sub octave oscillator + Waveshaper saturation
        const lowpass = this.ctx.createBiquadFilter();
        lowpass.type = 'lowpass';
        lowpass.frequency.setValueAtTime(800, this.ctx.currentTime);

        const bassBoost = this.ctx.createBiquadFilter();
        bassBoost.type = 'lowshelf';
        bassBoost.frequency.setValueAtTime(200, this.ctx.currentTime);
        bassBoost.gain.setValueAtTime((currentParams.subBass ?? 70) / 5, this.ctx.currentTime);

        const distortion = this.ctx.createWaveShaper();
        distortion.curve = this.makeDistortionCurve(15);

        this.effectInputNode.connect(lowpass);
        lowpass.connect(bassBoost);
        bassBoost.connect(distortion);
        distortion.connect(this.effectOutputNode);

        this.activeNodes.push(lowpass, bassBoost, distortion);
        break;
      }

      case 'alien': {
        // Highpass + LFO vibrato fast pitch modulation
        const highpass = this.ctx.createBiquadFilter();
        highpass.type = 'highpass';
        highpass.frequency.setValueAtTime(600, this.ctx.currentTime);

        const delay = this.ctx.createDelay(0.1);
        delay.delayTime.setValueAtTime(0.01, this.ctx.currentTime);

        const lfo = this.ctx.createOscillator();
        lfo.type = 'sine';
        lfo.frequency.setValueAtTime(currentParams.wobble ?? 6, this.ctx.currentTime);

        const lfoGain = this.ctx.createGain();
        lfoGain.gain.setValueAtTime(0.003, this.ctx.currentTime);

        lfo.connect(lfoGain);
        lfoGain.connect(delay.delayTime);
        lfo.start();

        this.effectInputNode.connect(highpass);
        highpass.connect(delay);
        delay.connect(this.effectOutputNode);

        this.activeNodes.push(highpass, delay, lfo, lfoGain);
        break;
      }

      case 'telephone': {
        // Highpass filter at 500Hz + Lowpass at 3000Hz + WaveShaper overdrive
        const hp = this.ctx.createBiquadFilter();
        hp.type = 'highpass';
        hp.frequency.setValueAtTime(currentParams.lowCut ?? 500, this.ctx.currentTime);

        const lp = this.ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.setValueAtTime(currentParams.highCut ?? 3000, this.ctx.currentTime);

        const drive = currentParams.drive ?? 30;
        const shaper = this.ctx.createWaveShaper();
        shaper.curve = this.makeDistortionCurve(drive);

        this.effectInputNode.connect(hp);
        hp.connect(lp);
        lp.connect(shaper);
        shaper.connect(this.effectOutputNode);

        this.activeNodes.push(hp, lp, shaper);
        break;
      }

      case 'delay': {
        const delayTime = (currentParams.delayTime ?? 320) / 1000;
        const feedbackVal = (currentParams.feedback ?? 45) / 100;
        const mixVal = (currentParams.mix ?? 50) / 100;

        const delayNode = this.ctx.createDelay(2.0);
        delayNode.delayTime.setValueAtTime(delayTime, this.ctx.currentTime);

        const feedbackGain = this.ctx.createGain();
        feedbackGain.gain.setValueAtTime(feedbackVal, this.ctx.currentTime);

        const dryGain = this.ctx.createGain();
        dryGain.gain.setValueAtTime(1 - mixVal * 0.5, this.ctx.currentTime);

        const wetGain = this.ctx.createGain();
        wetGain.gain.setValueAtTime(mixVal, this.ctx.currentTime);

        // Input to dry & delay
        this.effectInputNode.connect(dryGain);
        dryGain.connect(this.effectOutputNode);

        this.effectInputNode.connect(delayNode);
        delayNode.connect(feedbackGain);
        feedbackGain.connect(delayNode); // feedback loop

        delayNode.connect(wetGain);
        wetGain.connect(this.effectOutputNode);

        this.activeNodes.push(delayNode, feedbackGain, dryGain, wetGain);
        break;
      }

      case 'reverb': {
        const mixVal = (currentParams.mix ?? 60) / 100;
        const decayVal = currentParams.decay ?? 2.5;

        const convolver = this.ctx.createConvolver();
        convolver.buffer = this.createImpulseResponse(decayVal, 2.0);

        const dryGain = this.ctx.createGain();
        dryGain.gain.setValueAtTime(1 - mixVal * 0.4, this.ctx.currentTime);

        const wetGain = this.ctx.createGain();
        wetGain.gain.setValueAtTime(mixVal * 1.2, this.ctx.currentTime);

        this.effectInputNode.connect(dryGain);
        dryGain.connect(this.effectOutputNode);

        this.effectInputNode.connect(convolver);
        convolver.connect(wetGain);
        wetGain.connect(this.effectOutputNode);

        this.activeNodes.push(convolver, dryGain, wetGain);
        break;
      }

      case 'distortion': {
        const driveAmount = currentParams.drive ?? 65;
        const toneFreq = currentParams.tone ?? 2500;

        const shaper = this.ctx.createWaveShaper();
        shaper.curve = this.makeDistortionCurve(driveAmount * 2);

        const toneFilter = this.ctx.createBiquadFilter();
        toneFilter.type = 'lowpass';
        toneFilter.frequency.setValueAtTime(toneFreq, this.ctx.currentTime);

        this.effectInputNode.connect(shaper);
        shaper.connect(toneFilter);
        toneFilter.connect(this.effectOutputNode);

        this.activeNodes.push(shaper, toneFilter);
        break;
      }

      case 'flanger': {
        const speed = currentParams.speed ?? 0.5;
        const depthVal = (currentParams.depth ?? 70) / 100;

        const delay = this.ctx.createDelay(0.02);
        delay.delayTime.setValueAtTime(0.003, this.ctx.currentTime);

        const lfo = this.ctx.createOscillator();
        lfo.type = 'sine';
        lfo.frequency.setValueAtTime(speed, this.ctx.currentTime);

        const lfoGain = this.ctx.createGain();
        lfoGain.gain.setValueAtTime(0.002 * depthVal, this.ctx.currentTime);

        lfo.connect(lfoGain);
        lfoGain.connect(delay.delayTime);
        lfo.start();

        const wetGain = this.ctx.createGain();
        wetGain.gain.value = 0.7;

        this.effectInputNode.connect(this.effectOutputNode); // Dry pass
        this.effectInputNode.connect(delay);
        delay.connect(wetGain);
        wetGain.connect(this.effectOutputNode);

        this.activeNodes.push(delay, lfo, lfoGain, wetGain);
        break;
      }

      case 'tremolo': {
        const rate = currentParams.rate ?? 6;
        const depthVal = (currentParams.depth ?? 80) / 100;

        const tremoloGain = this.ctx.createGain();
        tremoloGain.gain.setValueAtTime(1 - depthVal / 2, this.ctx.currentTime);

        const lfo = this.ctx.createOscillator();
        lfo.type = 'sine';
        lfo.frequency.setValueAtTime(rate, this.ctx.currentTime);

        const lfoGain = this.ctx.createGain();
        lfoGain.gain.setValueAtTime(depthVal / 2, this.ctx.currentTime);

        lfo.connect(lfoGain);
        lfoGain.connect(tremoloGain.gain);
        lfo.start();

        this.effectInputNode.connect(tremoloGain);
        tremoloGain.connect(this.effectOutputNode);

        this.activeNodes.push(tremoloGain, lfo, lfoGain);
        break;
      }

      default: {
        this.effectInputNode.connect(this.effectOutputNode);
        break;
      }
    }
  }

  private updateActiveEffectParams() {
    // Re-apply the active effect to reflect new parameter settings dynamically
    this.applyEffect(this.activeEffectId);
  }

  private clearEffectChain() {
    this.activeNodes.forEach(node => {
      try {
        if ('stop' in node && typeof (node as OscillatorNode).stop === 'function') {
          (node as OscillatorNode).stop();
        }
        node.disconnect();
      } catch (err) {
        // Silently ignore already disconnected node errors
      }
    });
    this.activeNodes = [];

    if (this.effectInputNode) {
      try {
        this.effectInputNode.disconnect();
      } catch (err) {
        // ignore
      }
    }
  }

  private makeDistortionCurve(amount: number): Float32Array<ArrayBuffer> {
    const k = typeof amount === 'number' ? amount : 50;
    const n_samples = 44100;
    const curve = new Float32Array(n_samples);
    const deg = Math.PI / 180;
    for (let i = 0; i < n_samples; ++i) {
      const x = (i * 2) / n_samples - 1;
      curve[i] = ((3 + k) * x * 20 * deg) / (Math.PI + k * Math.abs(x));
    }
    return curve;
  }

  private createImpulseResponse(duration: number, decay: number): AudioBuffer {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();
    }
    const sampleRate = this.ctx.sampleRate;
    const length = sampleRate * duration;
    const impulse = this.ctx.createBuffer(2, length, sampleRate);
    const left = impulse.getChannelData(0);
    const right = impulse.getChannelData(1);

    for (let i = 0; i < length; i++) {
      const n = length - i;
      left[i] = (Math.random() * 2 - 1) * Math.pow(n / length, decay);
      right[i] = (Math.random() * 2 - 1) * Math.pow(n / length, decay);
    }
    return impulse;
  }
}

export const audioEngine = new AudioEngine();
