import { useEffect, useRef } from 'react';
import React from 'react';

function useModernCanvas(canvasRef, active) {
  useEffect(() => {
    if (!active) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;

    let time = 0;
    const cars = [];
    for (let i = 0; i < 20; i++) {
      cars.push({
        x: Math.random() * canvas.width,
        y: 0,
        speed: (Math.random() * 2 + 1) * (Math.random() > 0.5 ? 1 : -1),
        color: Math.random() > 0.5 ? '#ff3333' : '#ffffff',
        lane: i % 4,
      });
    }

    let raf;
    const draw = () => {
      time += 0.016;
      const W = canvas.width;
      const H = canvas.height;
      ctx.clearRect(0, 0, W, H);

      const sky = ctx.createLinearGradient(0, 0, 0, H * 0.6);
      sky.addColorStop(0, '#020812');
      sky.addColorStop(1, '#071428');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, H * 0.6);

      for (let i = 0; i < 60; i++) {
        const sx = ((i * 173.1) % W);
        const sy = ((i * 97.7) % (H * 0.4));
        const alpha = 0.3 + Math.sin(time * 1.5 + i) * 0.2;
        ctx.beginPath();
        ctx.arc(sx, sy, 0.7, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255,255,255,${alpha})`;
        ctx.fill();
      }

      const ground = H * 0.6;

      const gnd = ctx.createLinearGradient(0, ground, 0, H);
      gnd.addColorStop(0, '#0d141e');
      gnd.addColorStop(1, '#070c12');
      ctx.fillStyle = gnd;
      ctx.fillRect(0, ground, W, H - ground);

      const buildings = [
        { x: 0.02, w: 0.08, h: 0.5, color: '#111822' },
        { x: 0.11, w: 0.06, h: 0.65, color: '#0d1520' },
        { x: 0.18, w: 0.1, h: 0.45, color: '#131e2a' },
        { x: 0.29, w: 0.07, h: 0.72, color: '#0e1822' },
        { x: 0.37, w: 0.09, h: 0.55, color: '#111c28' },
        { x: 0.47, w: 0.06, h: 0.8, color: '#0c1520' },
        { x: 0.54, w: 0.08, h: 0.6, color: '#10182a' },
        { x: 0.63, w: 0.07, h: 0.68, color: '#0e1828' },
        { x: 0.71, w: 0.1, h: 0.5, color: '#121e28' },
        { x: 0.82, w: 0.07, h: 0.75, color: '#0d1622' },
        { x: 0.9, w: 0.09, h: 0.55, color: '#111a26' },
      ];

      for (const b of buildings) {
        const bx = b.x * W;
        const bw = b.w * W;
        const bh = b.h * ground;
        const by = ground - bh;

        ctx.fillStyle = b.color;
        ctx.fillRect(bx, by, bw, bh);

        const cols = Math.floor(bw / 12);
        const rows = Math.floor(bh / 18);
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            const isLit = ((r * 7 + c * 13 + Math.floor(time * 0.1)) % 5 !== 0);
            if (!isLit) continue;
            const hue = 200 + (c + r) * 10;
            ctx.fillStyle = `hsla(${hue},70%,65%,0.7)`;
            ctx.fillRect(bx + 4 + c * 12, by + 4 + r * 18, 7, 9);
          }
        }

        const glow = ctx.createLinearGradient(bx, ground - 20, bx, ground + 10);
        glow.addColorStop(0, 'rgba(68,136,255,0.08)');
        glow.addColorStop(1, 'rgba(68,136,255,0)');
        ctx.fillStyle = glow;
        ctx.fillRect(bx, ground - 20, bw, 30);
      }

      for (const b of buildings) {
        if (b.h > 0.6) {
          const bx = (b.x + b.w / 2) * W;
          const by = ground - b.h * ground;
          const blink = Math.sin(time * 2 + b.x * 10) > 0;
          if (blink) {
            ctx.beginPath();
            ctx.arc(bx, by - 4, 3, 0, Math.PI * 2);
            ctx.fillStyle = 'rgba(255,80,80,0.9)';
            ctx.fill();
          }
        }
      }

      const bbX = W * 0.35;
      const bbY = ground - H * 0.35;
      const bbW = W * 0.1;
      const bbH = H * 0.06;
      const bbHue = (time * 30) % 360;
      ctx.fillStyle = `hsla(${bbHue},90%,55%,0.85)`;
      ctx.fillRect(bbX, bbY, bbW, bbH);
      ctx.strokeStyle = 'rgba(255,255,255,0.3)';
      ctx.lineWidth = 1;
      ctx.strokeRect(bbX, bbY, bbW, bbH);

      ctx.fillStyle = '#0a0e14';
      ctx.fillRect(0, ground, W, H * 0.08);
      ctx.strokeStyle = 'rgba(255,220,0,0.4)';
      ctx.lineWidth = 2;
      ctx.setLineDash([20, 15]);
      ctx.beginPath();
      ctx.moveTo(0, ground + H * 0.04);
      ctx.lineTo(W, ground + H * 0.04);
      ctx.stroke();
      ctx.setLineDash([]);

      const roadY = ground + H * 0.04;
      for (const car of cars) {
        car.y = roadY + (car.lane % 2 === 0 ? -8 : 8);
        car.x += car.speed;
        if (car.x > W + 20) car.x = -20;
        if (car.x < -20) car.x = W + 20;

        const glowColor = car.speed > 0 ? car.color : '#ff4444';
        const cGrad = ctx.createRadialGradient(car.x, car.y, 0, car.x, car.y, 25);
        cGrad.addColorStop(0, `${glowColor}88`);
        cGrad.addColorStop(1, `${glowColor}00`);
        ctx.fillStyle = cGrad;
        ctx.fillRect(car.x - 25, car.y - 25, 50, 50);

        ctx.fillStyle = glowColor;
        ctx.fillRect(car.x - 4, car.y - 2, 8, 4);
      }

      raf = requestAnimationFrame(draw);
    };

    draw();
    return () => cancelAnimationFrame(raf);
  }, [active]);
}

export default function ModernEra({ active = false }) {
  const canvasRef = useRef(null);
  useModernCanvas(canvasRef, active);

  return (
    <div className="era-section vignette" id="era-modern" style={{ background: '#020810', height: '100vh' }}>
      <canvas ref={canvasRef} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} />
      <div className="era-overlay">
        <div className="era-text" style={{ color: 'rgba(68,136,255,0.35)', fontSize: 'clamp(0.8rem, 2vw, 1rem)', letterSpacing: '1em', marginBottom: '1.5rem' }}>
          2026
        </div>
        <h1
          className="era-text"
          style={{
            fontSize: 'clamp(2.5rem, 8vw, 7rem)',
            color: '#88ccff',
            textShadow: '0 0 40px rgba(68,136,255,0.7), 0 0 80px rgba(68,136,255,0.3)',
            fontWeight: '100',
            textAlign: 'center',
            lineHeight: 1.1,
          }}
        >
          CONNECTED<br />HUMANITY
        </h1>
        <div style={{ marginTop: '2rem', width: '120px', height: '1px', background: 'linear-gradient(to right, transparent, rgba(68,136,255,0.8), transparent)' }} />
      </div>
    </div>
  );
}
