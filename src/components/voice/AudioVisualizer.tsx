import React, { useEffect, useRef } from 'react';
import { Volume2, Activity } from 'lucide-react';

interface AudioVisualizerProps {
  analyserNode: AnalyserNode | null;
  isMicActive: boolean;
  activeEffectName: string;
}

export const AudioVisualizer: React.FC<AudioVisualizerProps> = ({
  analyserNode,
  isMicActive,
  activeEffectName,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    let animationFrameId: number;

    const render = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;

      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const width = canvas.width;
      const height = canvas.height;

      // Clear background
      ctx.fillStyle = '#18181b'; // zinc-900
      ctx.fillRect(0, 0, width, height);

      if (!isMicActive || !analyserNode) {
        // Render idle flatline
        ctx.strokeStyle = '#3f3f46'; // zinc-700
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, height / 2);
        ctx.lineTo(width, height / 2);
        ctx.stroke();

        ctx.fillStyle = '#71717a'; // zinc-500
        ctx.font = '12px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('Mikrofon ist inaktiv — Klicke oben auf "Mikrofon Starten"', width / 2, height / 2 - 12);
        return;
      }

      const bufferLength = analyserNode.frequencyBinCount;
      const dataArray = new Uint8Array(bufferLength);
      analyserNode.getByteFrequencyData(dataArray);

      // 1. Draw Frequency Spectrum Bars
      const barWidth = (width / bufferLength) * 2.5;
      let x = 0;

      for (let i = 0; i < bufferLength; i++) {
        const barHeight = (dataArray[i] / 255) * (height - 20);

        // Gradient color from violet to cyan
        const gradient = ctx.createLinearGradient(0, height, 0, 0);
        gradient.addColorStop(0, '#6366f1'); // indigo-500
        gradient.addColorStop(0.5, '#a855f7'); // purple-500
        gradient.addColorStop(1, '#06b6d4'); // cyan-500

        ctx.fillStyle = gradient;
        ctx.fillRect(x, height - barHeight, barWidth - 1, barHeight);

        x += barWidth;
      }

      // 2. Draw Waveform Overlay
      const timeData = new Uint8Array(bufferLength);
      analyserNode.getByteTimeDomainData(timeData);

      ctx.lineWidth = 2;
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.7)';
      ctx.beginPath();

      const sliceWidth = (width * 1.0) / bufferLength;
      let waveX = 0;

      for (let i = 0; i < bufferLength; i++) {
        const v = timeData[i] / 128.0;
        const y = (v * height) / 2;

        if (i === 0) {
          ctx.moveTo(waveX, y);
        } else {
          ctx.lineTo(waveX, y);
        }

        waveX += sliceWidth;
      }

      ctx.lineTo(width, height / 2);
      ctx.stroke();

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [analyserNode, isMicActive]);

  return (
    <div className="bg-zinc-900/90 border border-zinc-800 rounded-2xl p-4 shadow-xl">
      <div className="flex items-center justify-between mb-3 px-1">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-zinc-400">
          <Activity className="w-4 h-4 text-indigo-400" />
          <span>Echtzeit Audio-Visualizer</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="inline-block w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
          <span className="text-xs text-zinc-300 font-medium">
            Aktiv: <strong className="text-indigo-300">{activeEffectName}</strong>
          </span>
        </div>
      </div>

      <div className="relative rounded-xl overflow-hidden border border-zinc-800/80 bg-zinc-950">
        <canvas
          ref={canvasRef}
          width={800}
          height={140}
          className="w-full h-28 sm:h-36 object-cover block"
        />
      </div>
    </div>
  );
};
