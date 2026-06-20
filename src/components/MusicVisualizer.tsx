import { useEffect, useRef } from 'react';
import { getAnalyser } from '../audio/songEngine';

interface VisualizerProps {
  height?: number;
  barColor?: string;
  glowColor?: string;
  active?: boolean;
}

export default function MusicVisualizer({ height = 120, barColor = '#FF3D8A', glowColor = '#3DEFFF', active = true }: VisualizerProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rafRef = useRef<number>(0);
  const phaseRef = useRef(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;

    function resize() {
      const rect = canvas!.getBoundingClientRect();
      canvas!.width = rect.width * dpr;
      canvas!.height = rect.height * dpr;
      ctx!.scale(dpr, dpr);
    }
    resize();

    function draw() {
      const rect = canvas!.getBoundingClientRect();
      const w = rect.width;
      const h = rect.height;
      ctx!.clearRect(0, 0, w, h);

      const analyser = getAnalyser();
      const barCount = 48;
      const gap = 4;
      const barWidth = (w - gap * (barCount - 1)) / barCount;

      let values: Float32Array | number[] = [];
      if (analyser) {
        try {
          values = analyser.getValue() as Float32Array;
        } catch {
          values = [];
        }
      }

      phaseRef.current += 0.12;

      for (let i = 0; i < barCount; i++) {
        let amp = 0.08;
        if (values && (values as Float32Array).length) {
          const idx = Math.floor((i / barCount) * (values as Float32Array).length);
          amp = Math.min(1, Math.abs((values as Float32Array)[idx] ?? 0) * 3.2);
        }
        // idle ambient wave so it never looks dead
        const ambient = 0.15 + 0.1 * Math.sin(phaseRef.current + i * 0.4);
        const finalAmp = active ? Math.max(amp, ambient * 0.6) : ambient;
        const barHeight = Math.max(4, finalAmp * h);

        const x = i * (barWidth + gap);
        const y = h - barHeight;

        const grad = ctx!.createLinearGradient(0, y, 0, h);
        grad.addColorStop(0, glowColor);
        grad.addColorStop(1, barColor);
        ctx!.fillStyle = grad;
        ctx!.shadowColor = glowColor;
        ctx!.shadowBlur = 8;
        ctx!.beginPath();
        ctx!.roundRect(x, y, barWidth, barHeight, 3);
        ctx!.fill();
      }

      rafRef.current = requestAnimationFrame(draw);
    }

    draw();
    window.addEventListener('resize', resize);
    return () => {
      cancelAnimationFrame(rafRef.current);
      window.removeEventListener('resize', resize);
    };
  }, [active, barColor, glowColor]);

  return <canvas ref={canvasRef} style={{ width: '100%', height }} />;
}
