import { useEffect, useRef } from 'react';
import type { ThemePreset } from '../types/profile';

export type ParticleDensity = 'low' | 'medium' | 'high';

interface AmbientBackgroundProps {
  theme: ThemePreset;
  paused: boolean;
  density: ParticleDensity;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  alpha: number;
  pulsePhase: number;
  pulseSpeed: number;
  colorIdx: number;
}

const DENSITY_COUNTS: Record<ParticleDensity, number> = {
  low: 34,
  medium: 62,
  high: 96,
};

export function AmbientBackground({ theme, paused, density }: AmbientBackgroundProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointerRef = useRef<{ x: number; y: number; active: boolean }>({
    x: -9999,
    y: -9999,
    active: false,
  });
  const themeRef = useRef(theme);
  const pausedRef = useRef(paused);

  useEffect(() => {
    themeRef.current = theme;
  }, [theme]);

  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const targetCount = Math.round(
      DENSITY_COUNTS[density] * Math.min(1.15, Math.max(0.55, (width * height) / (1440 * 900)))
    );

    const particles: Particle[] = Array.from({ length: targetCount }, (_, i) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.42,
      vy: (Math.random() - 0.5) * 0.36 - 0.06,
      radius: 1.1 + Math.random() * 2.4,
      alpha: 0.25 + Math.random() * 0.55,
      pulsePhase: Math.random() * Math.PI * 2,
      pulseSpeed: 0.008 + Math.random() * 0.016,
      colorIdx: i % 4,
    }));

    const handlePointerMove = (e: PointerEvent) => {
      pointerRef.current.x = e.clientX;
      pointerRef.current.y = e.clientY;
      pointerRef.current.active = true;
    };

    const handlePointerLeave = () => {
      pointerRef.current.active = false;
    };

    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    document.addEventListener('pointerleave', handlePointerLeave);

    let rafId = 0;

    const renderFrame = (advance: boolean) => {
      const currentTheme = themeRef.current;
      const pointer = pointerRef.current;
      ctx.clearRect(0, 0, width, height);

      // Soft cursor aura glow on dark & light backgrounds
      if (pointer.active) {
        const aura = ctx.createRadialGradient(
          pointer.x,
          pointer.y,
          0,
          pointer.x,
          pointer.y,
          240
        );
        const auraAlpha = currentTheme.mode === 'light' ? 0.07 : 0.12;
        aura.addColorStop(0, `rgba(${currentTheme.linkColor}, ${auraAlpha})`);
        aura.addColorStop(1, `rgba(${currentTheme.linkColor}, 0)`);
        ctx.fillStyle = aura;
        ctx.beginPath();
        ctx.arc(pointer.x, pointer.y, 240, 0, Math.PI * 2);
        ctx.fill();
      }

      const connectionDist = 115;
      const interactionRadius = 155;

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        if (advance) {
          p.pulsePhase += p.pulseSpeed;

          // Subtle cursor repulsion so particles glide gracefully around the pointer
          if (pointer.active) {
            const dx = p.x - pointer.x;
            const dy = p.y - pointer.y;
            const distSq = dx * dx + dy * dy;
            if (distSq > 1 && distSq < interactionRadius * interactionRadius) {
              const dist = Math.sqrt(distSq);
              const force = (1 - dist / interactionRadius) * 0.42;
              p.vx += (dx / dist) * force;
              p.vy += (dy / dist) * force;
            }
          }

          // Gentle velocity damping toward ambient drift
          p.vx *= 0.985;
          p.vy *= 0.985;
          const speed = Math.hypot(p.vx, p.vy);
          if (speed < 0.14) {
            p.vx += (Math.random() - 0.5) * 0.025;
            p.vy += (Math.random() - 0.5) * 0.025;
          } else if (speed > 1.8) {
            p.vx = (p.vx / speed) * 1.8;
            p.vy = (p.vy / speed) * 1.8;
          }

          p.x += p.vx;
          p.y += p.vy;

          if (p.x < -16) p.x = width + 16;
          if (p.x > width + 16) p.x = -16;
          if (p.y < -16) p.y = height + 16;
          if (p.y > height + 16) p.y = -16;
        }

        // Draw subtle constellation lines between nearby particles
        for (let j = i + 1; j < particles.length; j++) {
          const q = particles[j];
          const dx = p.x - q.x;
          const dy = p.y - q.y;
          const distSq = dx * dx + dy * dy;
          if (distSq < connectionDist * connectionDist) {
            const dist = Math.sqrt(distSq);
            const alpha = (1 - dist / connectionDist) * currentTheme.lineOpacity;
            ctx.strokeStyle = `rgba(${currentTheme.linkColor}, ${alpha.toFixed(3)})`;
            ctx.lineWidth = 0.7;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.stroke();
          }
        }

        // Draw luminous particle with soft halo
        const rgb = currentTheme.particleColors[p.colorIdx % currentTheme.particleColors.length];
        const pulse = 0.72 + 0.28 * Math.sin(p.pulsePhase);
        const drawAlpha = p.alpha * pulse * (currentTheme.mode === 'light' ? 0.72 : 1);

        const halo = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.radius * 3.8);
        halo.addColorStop(0, `rgba(${rgb}, ${(drawAlpha * 0.55).toFixed(3)})`);
        halo.addColorStop(1, `rgba(${rgb}, 0)`);
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius * 3.8, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = `rgba(${rgb}, ${drawAlpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const tick = () => {
      renderFrame(!pausedRef.current && !prefersReduced);
      rafId = window.requestAnimationFrame(tick);
    };

    renderFrame(false);
    if (!prefersReduced) {
      rafId = window.requestAnimationFrame(tick);
    }

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', handlePointerMove);
      document.removeEventListener('pointerleave', handlePointerLeave);
    };
  }, [density]);

  return (
    <div
      className={`pointer-events-none fixed inset-0 z-0 overflow-hidden ${paused ? 'motion-paused' : ''}`}
      aria-hidden="true"
    >
      {/* Shifting ambient gradient washes */}
      <div
        className="ambient-orb-a absolute -top-[18%] -left-[12%] h-[68vh] w-[62vw] rounded-full blur-[110px]"
        style={{ background: `radial-gradient(circle, var(--grad-orb-1) 0%, transparent 70%)` }}
      />
      <div
        className="ambient-orb-b absolute top-[12%] -right-[14%] h-[64vh] w-[58vw] rounded-full blur-[120px]"
        style={{ background: `radial-gradient(circle, var(--grad-orb-2) 0%, transparent 72%)` }}
      />
      <div
        className="ambient-orb-c absolute -bottom-[20%] left-[22%] h-[58vh] w-[60vw] rounded-full blur-[115px]"
        style={{ background: `radial-gradient(circle, var(--grad-orb-3) 0%, transparent 72%)` }}
      />

      {/* Mouse-reactive Canvas 2D floating particle layer */}
      <canvas ref={canvasRef} className="block h-full w-full" />
    </div>
  );
}
