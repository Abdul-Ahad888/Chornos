import { useEffect, useRef } from 'react';
import React from 'react';
function useMedievalCanvas(canvasRef, active) {
  useEffect(() => {
    if (!active) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;

    let time = 0;
    const embers = [];
    for (let i = 0; i < 60; i++) {
      embers.push({
        x: Math.random() * canvas.width,
        y: canvas.height * 0.7 + Math.random() * 100,
        vx: (Math.random() - 0.5) * 0.8,
        vy: -(Math.random() * 1.5 + 0.5),
        size: Math.random() * 2.5 + 0.8,
        life: Math.random(),
      });
    }

    let raf;
    const draw = () => {
      time += 0.016;
      const W = canvas.width;
      const H = canvas.height;

      ctx.clearRect(0, 0, W, H);

      const sky = ctx.createLinearGradient(0, 0, 0, H);
      sky.addColorStop(0, '#050a14');
      sky.addColorStop(0.5, '#0d1a28');
      sky.addColorStop(1, '#0a1520');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, H);

      const moonGrad = ctx.createRadialGradient(W * 0.15, H * 0.12, 0, W * 0.15, H * 0.12, 40);
      moonGrad.addColorStop(0, 'rgba(230,240,255,0.95)');
      moonGrad.addColorStop(0.5, 'rgba(180,200,230,0.6)');
      moonGrad.addColorStop(1, 'rgba(100,130,180,0)');
      ctx.fillStyle = moonGrad;
      ctx.fillRect(0, 0, W, H * 0.5);
      ctx.beginPath();
      ctx.arc(W * 0.15, H * 0.12, 28, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(220,235,255,0.9)';
      ctx.fill();

      for (let i = 0; i < 80; i++) {
        const sx = ((i * 137.5) % W);
        const sy = ((i * 83.3) % (H * 0.55));
        const flicker = 0.4 + Math.sin(time * 2 + i) * 0.3;
        ctx.beginPath();
        ctx.arc(sx, sy, 0.8, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255,255,255,${flicker})`;
        ctx.fill();
      }

      const drawMountain = (x, y, w, h, col) => {
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x - w / 2, y + h);
        ctx.lineTo(x + w / 2, y + h);
        ctx.closePath();
        ctx.fill();
      };

      const ground = H * 0.72;
      drawMountain(W * 0.1, ground - H * 0.25, W * 0.3, H * 0.25, 'rgba(20,30,40,0.9)');
      drawMountain(W * 0.35, ground - H * 0.32, W * 0.35, H * 0.32, 'rgba(25,35,48,0.95)');
      drawMountain(W * 0.65, ground - H * 0.28, W * 0.32, H * 0.28, 'rgba(18,28,40,0.9)');
      drawMountain(W * 0.88, ground - H * 0.22, W * 0.28, H * 0.22, 'rgba(22,32,44,0.85)');

      const drawCastle = (cx, base, scale) => {
        ctx.fillStyle = `rgba(35,45,60,${0.85 + Math.sin(time * 0.1) * 0.05})`;
        ctx.fillRect(cx - 40 * scale, base - 80 * scale, 80 * scale, 80 * scale);
        for (let i = 0; i < 5; i++) {
          ctx.fillRect(cx - 40 * scale + i * 16 * scale, base - 88 * scale, 10 * scale, 12 * scale);
        }
        ctx.fillStyle = 'rgba(30,40,55,0.9)';
        ctx.fillRect(cx - 50 * scale, base - 100 * scale, 28 * scale, 100 * scale);
        ctx.beginPath();
        ctx.moveTo(cx - 50 * scale, base - 100 * scale);
        ctx.lineTo(cx - 36 * scale, base - 120 * scale);
        ctx.lineTo(cx - 22 * scale, base - 100 * scale);
        ctx.closePath();
        ctx.fillStyle = 'rgba(40,25,25,0.9)';
        ctx.fill();
        ctx.fillStyle = 'rgba(30,40,55,0.9)';
        ctx.fillRect(cx + 22 * scale, base - 95 * scale, 28 * scale, 95 * scale);
        ctx.beginPath();
        ctx.moveTo(cx + 22 * scale, base - 95 * scale);
        ctx.lineTo(cx + 36 * scale, base - 115 * scale);
        ctx.lineTo(cx + 50 * scale, base - 95 * scale);
        ctx.closePath();
        ctx.fillStyle = 'rgba(40,25,25,0.9)';
        ctx.fill();
        const flicker = 0.7 + Math.sin(time * 8 + cx) * 0.3;
        const torchGrad = ctx.createRadialGradient(cx, base - 60 * scale, 0, cx, base - 60 * scale, 30 * scale);
        torchGrad.addColorStop(0, `rgba(255,140,0,${flicker * 0.6})`);
        torchGrad.addColorStop(1, 'rgba(255,80,0,0)');
        ctx.fillStyle = torchGrad;
        ctx.fillRect(cx - 30 * scale, base - 90 * scale, 60 * scale, 60 * scale);
      };

      drawCastle(W * 0.5, ground, 1.2);
      drawCastle(W * 0.15, ground, 0.7);
      drawCastle(W * 0.82, ground, 0.8);

      const gnd = ctx.createLinearGradient(0, ground, 0, H);
      gnd.addColorStop(0, '#1a2a1a');
      gnd.addColorStop(1, '#0a1508');
      ctx.fillStyle = gnd;
      ctx.fillRect(0, ground, W, H - ground);

      for (let f = 0; f < 3; f++) {
        const fogGrad = ctx.createLinearGradient(0, ground - 20 + f * 15, 0, ground + 40 + f * 20);
        fogGrad.addColorStop(0, 'rgba(80,100,120,0)');
        fogGrad.addColorStop(0.5, `rgba(60,80,100,${0.08 + f * 0.04})`);
        fogGrad.addColorStop(1, 'rgba(40,60,80,0)');
        ctx.fillStyle = fogGrad;
        ctx.fillRect(-100 + Math.sin(time * 0.2 + f) * 30, ground - 20 + f * 15, W + 200, 60 + f * 20);
      }

      for (const e of embers) {
        e.x += e.vx;
        e.y += e.vy;
        e.life += 0.008;
        if (e.life > 1) {
          e.life = 0;
          e.x = W * 0.3 + Math.random() * W * 0.4;
          e.y = ground;
        }
        const alpha = Math.sin(e.life * Math.PI) * 0.8;
        ctx.beginPath();
        ctx.arc(e.x, e.y, e.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255,${100 + Math.random() * 80},0,${alpha})`;
        ctx.fill();
      }

      raf = requestAnimationFrame(draw);
    };

    draw();
    return () => cancelAnimationFrame(raf);
  }, [active]);
}

export default function MedievalEra({ active = false }) {
  const canvasRef = useRef(null);
  useMedievalCanvas(canvasRef, active);

  return (
    <div className="era-section vignette" id="era-medieval" style={{ background: '#060d18', height: '100vh' }}>
      <canvas ref={canvasRef} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} />
      <div className="era-overlay">
        <div className="era-text" style={{ color: 'rgba(180,200,220,0.35)', fontSize: 'clamp(0.8rem, 2vw, 1rem)', letterSpacing: '1em', marginBottom: '1.5rem' }}>
          1200 AD
        </div>
        <h1
          className="era-text"
          style={{
            fontSize: 'clamp(2.5rem, 8vw, 7rem)',
            color: '#c8d8e8',
            textShadow: '0 0 40px rgba(100,150,200,0.5), 0 4px 20px rgba(0,0,0,0.9)',
            fontWeight: '100',
            textAlign: 'center',
            lineHeight: 1.1,
          }}
        >
          THE AGE OF<br />IRON &amp; STONE
        </h1>
        <div style={{ marginTop: '2rem', width: '120px', height: '1px', background: 'linear-gradient(to right, transparent, rgba(180,200,220,0.6), transparent)' }} />
      </div>
    </div>
  );
}
