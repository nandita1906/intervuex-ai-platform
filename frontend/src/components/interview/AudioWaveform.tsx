/**
 * AudioWaveform — Real-time audio bar visualizer using Canvas.
 * Green bars for user speaking, violet bars for AI speaking.
 */

import { useEffect, useRef } from 'react';

interface AudioWaveformProps {
  /** 0-1 volume level */
  volume: number;
  /** Color theme */
  color?: string;
  /** Number of bars */
  bars?: number;
  /** Canvas height px */
  height?: number;
  className?: string;
}

export function AudioWaveform({
  volume,
  color = '#10b981',
  bars = 32,
  height = 56,
  className = '',
}: AudioWaveformProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const historyRef = useRef<number[]>(Array(bars).fill(0));
  const animRef = useRef<number>(0);
  const volumeRef = useRef(volume);

  useEffect(() => { volumeRef.current = volume; }, [volume]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d')!;

    const draw = () => {
      const W = canvas.width;
      const H = canvas.height;
      ctx.clearRect(0, 0, W, H);

      // Shift history left, push new volume sample with some noise
      const v = volumeRef.current;
      const noise = v > 0.02 ? (Math.random() - 0.5) * 0.15 : 0;
      const sample = Math.max(0, Math.min(1, v + noise));
      historyRef.current.shift();
      historyRef.current.push(sample);

      const barW = W / bars;
      const gap = 2;

      historyRef.current.forEach((val, i) => {
        const barH = Math.max(3, val * (H - 4));
        const x = i * barW + gap / 2;
        const y = (H - barH) / 2;

        // Gradient fill
        const grad = ctx.createLinearGradient(x, y, x, y + barH);
        grad.addColorStop(0, color + 'ff');
        grad.addColorStop(0.5, color + 'cc');
        grad.addColorStop(1, color + '55');

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.roundRect(x, y, barW - gap, barH, 2);
        ctx.fill();
      });

      animRef.current = requestAnimationFrame(draw);
    };

    animRef.current = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(animRef.current);
  }, [bars, color]);

  return (
    <canvas
      ref={canvasRef}
      width={bars * 10}
      height={height}
      className={`w-full ${className}`}
      style={{ height }}
    />
  );
}
