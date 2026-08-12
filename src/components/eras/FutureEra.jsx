import { useEffect, useRef } from 'react';  
import React from 'react';

function useCyberpunkCanvas(canvasRef, active) {
  useEffect(() => {
    if (!active) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;

    let time = 0;
    const rain = [];
    for (let i = 0; i < 150; i++) {
      rain.push({ x: Math.random() * canvas.width, y: Math.random() * canvas.height, speed: Math.random() * 8 + 5, len: Math.random() * 20 + 10, opacity: Math.random() * 0.4 + 0.1 });
    }
    const drones = [];
    for (let i = 0; i < 5; i++) {
      drones.push({ x: Math.random() * canvas.width, y: Math.random() * canvas.height * 0.5, vx: (Math.random() - 0.5) * 1.5, vy: (Math.random() - 0.5) * 0.5 });
    }

    let raf;
    const draw = () => {
      time += 0.016;
      const W = canvas.width;
      const H = canvas.height;
      ctx.clearRect(0, 0, W, H);

      ctx.fillStyle = '#000008';
      ctx.fillRect(0, 0, W, H);

      const ground = H * 0.65;

      const fogGrad = ctx.createLinearGradient(0, ground - 80, 0, ground + 40);
      fogGrad.addColorStop(0, 'rgba(0,255,240,0)');
      fogGrad.addColorStop(0.5, 'rgba(0,255,240,0.04)');
      fogGrad.addColorStop(1, 'rgba(0,255,240,0)');
      ctx.fillStyle = fogGrad;
      ctx.fillRect(0, ground - 80, W, 120);

      const neonColors = ['#00fff0', '#ff006e', '#aaff00', '#ff6600', '#aa00ff', '#0088ff'];
      const buildings = [
        { x: 0, w: 0.09, h: 0.55, nc: neonColors[0] },
        { x: 0.1, w: 0.07, h: 0.75, nc: neonColors[1] },
        { x: 0.18, w: 0.08, h: 0.62, nc: neonColors[2] },
        { x: 0.27, w: 0.06, h: 0.85, nc: neonColors[3] },
        { x: 0.34, w: 0.09, h: 0.7, nc: neonColors[4] },
        { x: 0.44, w: 0.07, h: 0.55, nc: neonColors[5] },
        { x: 0.52, w: 0.09, h: 0.9, nc: neonColors[0] },
        { x: 0.62, w: 0.07, h: 0.68, nc: neonColors[1] },
        { x: 0.7, w: 0.08, h: 0.78, nc: neonColors[2] },
        { x: 0.79, w: 0.06, h: 0.6, nc: neonColors[3] },
        { x: 0.86, w: 0.09, h: 0.82, nc: neonColors[4] },
        { x: 0.96, w: 0.04, h: 0.5, nc: neonColors[5] },
      ];

      for (const b of buildings) {
        const bx = b.x * W;
        const bw = b.w * W;
        const bh = b.h * ground;
        const by = ground - bh;

        ctx.fillStyle = '#050510';
        ctx.fillRect(bx, by, bw, bh);

        const stripFlicker = 0.7 + Math.sin(time * 3 + b.x * 20) * 0.3;
        ctx.fillStyle = b.nc;
        ctx.globalAlpha = stripFlicker;
        ctx.fillRect(bx + bw - 3, by + bh * 0.1, 3, bh * 0.8);
        ctx.globalAlpha = 1;

        const glow = ctx.createLinearGradient(bx + bw - 40, 0, bx + bw + 20, 0);
        glow.addColorStop(0, 'rgba(0,0,0,0)');
        glow.addColorStop(0.5, `${b.nc}22`);
        glow.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = glow;
        ctx.fillRect(bx + bw - 40, by, 60, bh);

        const cols = Math.floor(bw / 10);
        const rows = Math.floor(bh / 15);
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            const lit = ((r * 11 + c * 7 + Math.floor(time * 0.2)) % 6 !== 0);
            if (!lit) continue;
            ctx.fillStyle = `${b.nc}99`;
            ctx.fillRect(bx + 2 + c * 10, by + 3 + r * 15, 5, 7);
          }
        }

        const reflGrad = ctx.createLinearGradient(bx, ground, bx, ground + 30);
        reflGrad.addColorStop(0, `${b.nc}33`);
        reflGrad.addColorStop(1, `${b.nc}00`);
        ctx.fillStyle = reflGrad;
        ctx.fillRect(bx, ground, bw, 30);
      }

      const gndGrad = ctx.createLinearGradient(0, ground, 0, H);
      gndGrad.addColorStop(0, '#020210');
      gndGrad.addColorStop(1, '#010108');
      ctx.fillStyle = gndGrad;
      ctx.fillRect(0, ground, W, H - ground);

      for (const b of buildings) {
        const cx = (b.x + b.w / 2) * W;
        const reflW = b.w * W * 0.8;
        const reflGrad2 = ctx.createRadialGradient(cx, ground + 15, 0, cx, ground + 15, reflW / 2);
        reflGrad2.addColorStop(0, `${b.nc}40`);
        reflGrad2.addColorStop(1, `${b.nc}00`);
        ctx.fillStyle = reflGrad2;
        ctx.fillRect(cx - reflW / 2, ground + 5, reflW, 25);
      }

      ctx.save();
      ctx.translate(W * 0.5, ground - H * 0.25);
      for (let r = 0; r < 3; r++) {
        const ringR = (50 + r * 30);
        const ringOpacity = 0.2 + Math.sin(time * 2 + r) * 0.1;
        ctx.strokeStyle = `rgba(0,255,240,${ringOpacity})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.ellipse(0, 0, ringR, ringR * 0.3, time * (0.3 + r * 0.1), 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();

      for (const d of drones) {
        d.x += d.vx;
        d.y += d.vy;
        if (d.x < 0 || d.x > W) d.vx *= -1;
        if (d.y < 0 || d.y > ground * 0.8) d.vy *= -1;
        const droneGrad = ctx.createRadialGradient(d.x, d.y, 0, d.x, d.y, 12);
        droneGrad.addColorStop(0, 'rgba(255,0,110,0.6)');
        droneGrad.addColorStop(1, 'rgba(255,0,110,0)');
        ctx.fillStyle = droneGrad;
        ctx.fillRect(d.x - 12, d.y - 12, 24, 24);
        ctx.fillStyle = '#aaaacc';
        ctx.fillRect(d.x - 6, d.y - 3, 12, 6);
      }

      ctx.strokeStyle = 'rgba(0,255,240,0.25)';
      ctx.lineWidth = 0.8;
      for (const r of rain) {
        r.y += r.speed;
        if (r.y > H) { r.y = -r.len; r.x = Math.random() * W; }
        ctx.beginPath();
        ctx.moveTo(r.x, r.y);
        ctx.lineTo(r.x - 2, r.y + r.len);
        ctx.stroke();
      }

      raf = requestAnimationFrame(draw);
    };

    draw();
    return () => cancelAnimationFrame(raf);
  }, [active]);
}

export default function FutureEra({ active = false }) {
  const canvasRef = useRef(null);
  useCyberpunkCanvas(canvasRef, active);

  return (
    <div className="era-section vignette scanlines" id="era-future" style={{ background: '#000008', height: '100vh' }}>
      <canvas ref={canvasRef} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} />
      <div className="era-overlay">
        <div className="era-text" style={{ color: 'rgba(0,255,240,0.3)', fontSize: 'clamp(0.8rem, 2vw, 1rem)', letterSpacing: '1em', marginBottom: '1.5rem' }}>
          2150
        </div>
        <h1
          className="era-text"
          style={{
            fontSize: 'clamp(2.5rem, 8vw, 7rem)',
            color: '#00fff0',
            textShadow: '0 0 30px rgba(0,255,240,0.8), 0 0 60px rgba(0,255,240,0.4)',
            fontWeight: '100',
            textAlign: 'center',
            lineHeight: 1.1,
            animation: 'neonFlicker 4s infinite',
          }}
        >
          NEON<br />TOMORROW
        </h1>
        <div style={{ marginTop: '2rem', width: '120px', height: '1px', background: 'linear-gradient(to right, transparent, rgba(0,255,240,0.8), transparent)' }} />
      </div>
    </div>
  );
}
