import { useEffect, useRef } from 'react';
import React from 'react';

export default function ParticleCanvas() {
  const canvasRef = useRef(null);
  const particlesRef = useRef([]);
  const lastTimeRef = useRef(0);
  const scrollSpeedRef = useRef(0);
  const lastScrollRef = useRef(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d', {
      alpha: true,
      desynchronized: true,
    });
    if (!ctx) return;

    let raf = 0;
    let running = true;
    let width = 0;
    let height = 0;

    const reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    // Keep this global effect intentionally cheap.
    const MAX_PARTICLES = 45;
    const DPR = Math.min(window.devicePixelRatio || 1, 1.25);
    const COLORS = [
      '200,169,122',
      '68,136,255',
      '0,255,240',
      '167,139,250',
    ];

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;

      canvas.width = Math.max(1, Math.floor(width * DPR));
      canvas.height = Math.max(1, Math.floor(height * DPR));
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;

      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    };

    const spawnParticle = () => {
      if (particlesRef.current.length >= MAX_PARTICLES) return;

      particlesRef.current.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.25,
        vy: (Math.random() - 0.5) * 0.25 - 0.04,
        size: Math.random() * 1.8 + 0.5,
        opacity: Math.random() * 0.3 + 0.08,
        color: COLORS[(Math.random() * COLORS.length) | 0],
        life: 0,
        maxLife: 180 + Math.random() * 140,
      });
    };

    const handleScroll = () => {
      const scrollY = window.scrollY;
      scrollSpeedRef.current = Math.min(
        Math.abs(scrollY - lastScrollRef.current),
        40
      );
      lastScrollRef.current = scrollY;
    };

    const render = (time) => {
      if (!running) return;

      // Delta-time prevents speed changes on 120/144Hz displays.
      const dt = Math.min(
        (time - (lastTimeRef.current || time)) / 16.667,
        2
      );
      lastTimeRef.current = time;

      ctx.clearRect(0, 0, width, height);

      if (!reducedMotion) {
        if (
          particlesRef.current.length < MAX_PARTICLES &&
          Math.random() < 0.08
        ) {
          spawnParticle();
        }

        scrollSpeedRef.current *= Math.pow(0.9, dt);

        const alive = [];

        for (const p of particlesRef.current) {
          p.life += dt;

          if (p.life >= p.maxLife) continue;

          p.x += (p.vx + Math.sin(p.life * 0.02) * 0.12) * dt;
          p.y += (p.vy - scrollSpeedRef.current * 0.003) * dt;

          const progress = p.life / p.maxLife;
          const alpha = p.opacity * (1 - progress);

          ctx.globalAlpha = alpha;
          ctx.fillStyle = `rgb(${p.color})`;
          ctx.fillRect(p.x, p.y, p.size, p.size);

          alive.push(p);
        }

        particlesRef.current = alive;
        ctx.globalAlpha = 1;
      }

      raf = requestAnimationFrame(render);
    };

    resize();

    if (!reducedMotion) {
      for (let i = 0; i < 25; i++) spawnParticle();
      raf = requestAnimationFrame(render);
    } else {
      ctx.clearRect(0, 0, width, height);
    }

    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('scroll', handleScroll, { passive: true });

    const handleVisibility = () => {
      running = !document.hidden;

      if (running && !reducedMotion) {
        lastTimeRef.current = performance.now();
        cancelAnimationFrame(raf);
        raf = requestAnimationFrame(render);
      } else {
        cancelAnimationFrame(raf);
      }
    };

    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      running = false;
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      window.removeEventListener('scroll', handleScroll);
      document.removeEventListener('visibilitychange', handleVisibility);
      particlesRef.current = [];
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      id="particle-canvas"
      aria-hidden="true"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 2,
        pointerEvents: 'none',
      }}
    />
  );
}
