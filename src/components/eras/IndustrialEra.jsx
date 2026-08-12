import { useEffect, useRef } from 'react';
import React from 'react';

function useIndustrialCanvas(canvasRef, active) {
  useEffect(() => {
    if (!active) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;

    let time = 0;
    const steam = [];
    for (let i = 0; i < 40; i++) {
      steam.push({ x: Math.random() * canvas.width, y: canvas.height * 0.5 + Math.random() * 100, size: Math.random() * 30 + 10, opacity: Math.random() * 0.15, speed: Math.random() * 0.5 + 0.2 });
    }

    let raf;
    const draw = () => {
      time += 0.016;
      const W = canvas.width;
      const H = canvas.height;
      ctx.clearRect(0, 0, W, H);

      const sky = ctx.createLinearGradient(0, 0, 0, H * 0.65);
      sky.addColorStop(0, '#0f0800');
      sky.addColorStop(0.5, '#1a0f00');
      sky.addColorStop(1, '#2a1500');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, H * 0.65);

      for (let i = 0; i < 8; i++) {
        const cx = W * (0.05 + i * 0.13);
        const cy = H * 0.25 + Math.sin(time * 0.3 + i) * 15;
        const smokeGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, 60 + i * 8);
        smokeGrad.addColorStop(0, 'rgba(80,70,60,0.25)');
        smokeGrad.addColorStop(1, 'rgba(40,35,30,0)');
        ctx.fillStyle = smokeGrad;
        ctx.beginPath();
        ctx.ellipse(cx, cy, 60 + i * 8, 40, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      const ground = H * 0.65;

      const gnd = ctx.createLinearGradient(0, ground, 0, H);
      gnd.addColorStop(0, '#1a1005');
      gnd.addColorStop(1, '#0a0800');
      ctx.fillStyle = gnd;
      ctx.fillRect(0, ground, W, H - ground);

      const drawFactory = (x, base, w, scale) => {
        const bodyGrad = ctx.createLinearGradient(x, base - 80 * scale, x + w, base);
        bodyGrad.addColorStop(0, 'rgba(45,35,20,0.95)');
        bodyGrad.addColorStop(1, 'rgba(30,22,12,0.95)');
        ctx.fillStyle = bodyGrad;
        ctx.fillRect(x, base - 70 * scale, w, 70 * scale);

        const rows = Math.floor(3 * scale);
        const cols = Math.floor(w / (20 * scale));
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            const wx = x + 8 * scale + c * 20 * scale;
            const wy = base - 55 * scale + r * 18 * scale;
            const flicker = Math.random() > 0.02 ? 1 : 0;
            ctx.fillStyle = `rgba(255,140,20,${0.6 * flicker})`;
            ctx.fillRect(wx, wy, 8 * scale, 10 * scale);
          }
        }

        const numCh = Math.ceil(w / (30 * scale));
        for (let c = 0; c < numCh; c++) {
          const chX = x + 10 * scale + c * 28 * scale;
          ctx.fillStyle = 'rgba(25,18,8,0.95)';
          ctx.fillRect(chX, base - 120 * scale, 12 * scale, 55 * scale);
          for (let s = 0; s < 4; s++) {
            const sy = base - 120 * scale - s * 15 - time * 20 % 60;
            const sr = 8 + s * 5;
            const smokeGrad = ctx.createRadialGradient(chX + 6 * scale, sy, 0, chX + 6 * scale, sy, sr);
            smokeGrad.addColorStop(0, `rgba(90,80,70,${0.2 - s * 0.04})`);
            smokeGrad.addColorStop(1, 'rgba(70,60,50,0)');
            ctx.fillStyle = smokeGrad;
            ctx.beginPath();
            ctx.ellipse(chX + 6 * scale, sy, sr, sr * 0.7, 0, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      };

      drawFactory(W * 0.02, ground, W * 0.22, 1);
      drawFactory(W * 0.26, ground, W * 0.18, 0.85);
      drawFactory(W * 0.55, ground, W * 0.25, 1.1);
      drawFactory(W * 0.78, ground, W * 0.2, 0.9);

      const drawGear = (cx, cy, r, teeth, rotation) => {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(rotation);
        ctx.strokeStyle = 'rgba(100,80,50,0.8)';
        ctx.fillStyle = 'rgba(60,45,28,0.85)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        for (let i = 0; i < teeth * 2; i++) {
          const angle = (i / (teeth * 2)) * Math.PI * 2;
          const rad = i % 2 === 0 ? r : r * 0.75;
          ctx.lineTo(Math.cos(angle) * rad, Math.sin(angle) * rad);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.25, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(40,30,15,0.9)';
        ctx.fill();
        ctx.restore();
      };

      const gearY = ground - H * 0.08;
      drawGear(W * 0.08, gearY, H * 0.07, 12, time * 0.8);
      drawGear(W * 0.08 + H * 0.13, gearY, H * 0.045, 8, -time * 1.25);
      drawGear(W * 0.08 + H * 0.21, gearY, H * 0.06, 10, time * 0.94);

      drawGear(W * 0.88, gearY, H * 0.08, 14, -time * 0.6);
      drawGear(W * 0.88 - H * 0.14, gearY, H * 0.05, 8, time * 0.96);

      for (const s of steam) {
        s.y -= s.speed;
        s.opacity *= 0.993;
        if (s.y < 0 || s.opacity < 0.01) {
          s.y = ground + Math.random() * 50;
          s.x = Math.random() * W;
          s.opacity = Math.random() * 0.15;
        }
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(130,120,110,${s.opacity})`;
        ctx.fill();
      }

      for (let i = 0; i < 4; i++) {
        const fx = W * (0.08 + i * 0.23);
        const fireGrad = ctx.createRadialGradient(fx, ground, 0, fx, ground, 80);
        fireGrad.addColorStop(0, `rgba(255,100,0,${0.15 + Math.sin(time * 4 + i) * 0.08})`);
        fireGrad.addColorStop(1, 'rgba(255,50,0,0)');
        ctx.fillStyle = fireGrad;
        ctx.fillRect(fx - 80, ground - 40, 160, 80);
      }

      raf = requestAnimationFrame(draw);
    };

    draw();
    return () => cancelAnimationFrame(raf);
  }, [active]);
}

export default function IndustrialEra({ active = false }) {
  const canvasRef = useRef(null);
  useIndustrialCanvas(canvasRef, active);

  return (
    <div className="era-section vignette" id="era-industrial" style={{ background: '#0a0600', height: '100vh' }}>
      <canvas ref={canvasRef} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} />
      <div className="era-overlay">
        <div className="era-text" style={{ color: 'rgba(200,150,80,0.35)', fontSize: 'clamp(0.8rem, 2vw, 1rem)', letterSpacing: '1em', marginBottom: '1.5rem' }}>
          1850
        </div>
        <h1
          className="era-text"
          style={{
            fontSize: 'clamp(2.5rem, 8vw, 7rem)',
            color: '#d4a870',
            textShadow: '0 0 40px rgba(255,120,0,0.6), 0 4px 20px rgba(0,0,0,0.9)',
            fontWeight: '100',
            textAlign: 'center',
            lineHeight: 1.1,
          }}
        >
          THE MACHINE<br />AWAKENS
        </h1>
        <div style={{ marginTop: '2rem', width: '120px', height: '1px', background: 'linear-gradient(to right, transparent, rgba(200,150,80,0.8), transparent)' }} />
      </div>
    </div>
  );
}
