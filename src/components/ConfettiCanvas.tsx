import { useEffect, useRef } from 'react';
import { Player, ThemeMode } from '../types/game';

interface ConfettiCanvasProps {
  triggerKey: string | null;
  winner: Player | null;
  theme: ThemeMode;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  rotation: number;
  vRot: number;
  life: number;
  maxLife: number;
  shape: 'rect' | 'circle';
}

function getPalette(winner: Player, theme: ThemeMode): string[] {
  if (theme === 'paper') {
    return winner === 'X'
      ? ['#1e40af', '#3b82f6', '#60a5fa', '#1c1917', '#eab308']
      : ['#dc2626', '#ef4444', '#f97316', '#1c1917', '#f59e0b'];
  }
  if (theme === 'neon') {
    return winner === 'X'
      ? ['#00e5ff', '#70f3ff', '#38bdf8', '#f4f7ff', '#a855f7']
      : ['#ff2d95', '#ff7cc0', '#f43f5e', '#f4f7ff', '#fbbf24'];
  }
  return winner === 'X'
    ? ['#22d3ee', '#67e8f9', '#38bdf8', '#f1f5f9', '#fb923c']
    : ['#fb923c', '#fdba74', '#f97316', '#f1f5f9', '#22d3ee'];
}

export function ConfettiCanvas({ triggerKey, winner, theme }: ConfettiCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!triggerKey || !winner) return;
    if (typeof window === 'undefined') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = window.innerWidth;
    const height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const palette = getPalette(winner, theme);
    const particles: Particle[] = [];
    const originX = width / 2;
    const originY = Math.min(height * 0.44, 380);

    for (let i = 0; i < 64; i++) {
      const angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.9;
      const speed = 5 + Math.random() * 8.5;
      particles.push({
        x: originX + (Math.random() - 0.5) * 80,
        y: originY + (Math.random() - 0.5) * 40,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1.5,
        size: 5 + Math.random() * 5,
        color: palette[i % palette.length],
        rotation: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.25,
        life: 0,
        maxLife: 65 + Math.floor(Math.random() * 45),
        shape: i % 3 === 0 ? 'circle' : 'rect',
      });
    }

    let rafId = 0;
    const tick = () => {
      ctx.clearRect(0, 0, width, height);
      let alive = 0;

      for (const p of particles) {
        p.life += 1;
        if (p.life >= p.maxLife) continue;
        alive += 1;

        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.24; // gravity
        p.vx *= 0.985;
        p.rotation += p.vRot;

        const alpha = 1 - Math.pow(p.life / p.maxLife, 1.8);
        ctx.save();
        ctx.globalAlpha = Math.max(0, alpha);
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.fillStyle = p.color;

        if (p.shape === 'circle') {
          ctx.beginPath();
          ctx.arc(0, 0, p.size / 2, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.65);
        }
        ctx.restore();
      }

      if (alive > 0) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        ctx.clearRect(0, 0, width, height);
      }
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      ctx.clearRect(0, 0, width, height);
    };
  }, [triggerKey, winner, theme]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-50 h-full w-full"
    />
  );
}
