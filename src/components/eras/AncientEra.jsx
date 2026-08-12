import { useEffect, useRef } from 'react';
import React from 'react';

function useSandCanvas(canvasRef, active) {
  useEffect(() => {
    if (!active) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;

    const particles = [];
    for (let i = 0; i < 200; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        speed: Math.random() * 1.5 + 0.3,
        size: Math.random() * 2 + 0.5,
        opacity: Math.random() * 0.5 + 0.1,
      });
    }

    let raf;
    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const drawPyramid = (x, y, w, h) => {
        const gradient = ctx.createLinearGradient(x, y - h, x, y);
        gradient.addColorStop(0, 'rgba(200,150,60,0.9)');
        gradient.addColorStop(1, 'rgba(100,70,20,0.8)');
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.moveTo(x, y - h);
        ctx.lineTo(x - w / 2, y);
        ctx.lineTo(x + w / 2, y);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = 'rgba(60,40,10,0.5)';
        ctx.beginPath();
        ctx.moveTo(x, y - h);
        ctx.lineTo(x, y);
        ctx.lineTo(x + w / 2, y);
        ctx.closePath();
        ctx.fill();
      };

      const H = canvas.height;
      const W = canvas.width;
      const ground = H * 0.72;

      const sky = ctx.createLinearGradient(0, 0, 0, ground);
      sky.addColorStop(0, '#ff6633');
      sky.addColorStop(0.4, '#ff9944');
      sky.addColorStop(1, '#c87830');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, ground);

      const sunGrad = ctx.createRadialGradient(W * 0.78, H * 0.18, 0, W * 0.78, H * 0.18, 60);
      sunGrad.addColorStop(0, 'rgba(255,230,100,1)');
      sunGrad.addColorStop(0.4, 'rgba(255,180,40,0.8)');
      sunGrad.addColorStop(1, 'rgba(255,150,0,0)');
      ctx.fillStyle = sunGrad;
      ctx.fillRect(0, 0, W, ground);

      const gnd = ctx.createLinearGradient(0, ground, 0, H);
      gnd.addColorStop(0, '#8b6020');
      gnd.addColorStop(1, '#5a3a08');
      ctx.fillStyle = gnd;
      ctx.fillRect(0, ground, W, H - ground);

      drawPyramid(W * 0.5, ground, W * 0.32, H * 0.38);
      drawPyramid(W * 0.2, ground, W * 0.22, H * 0.26);
      drawPyramid(W * 0.78, ground, W * 0.18, H * 0.22);

      for (let i = 0; i < 5; i++) {
        const cx = W * (0.1 + i * 0.16);
        ctx.fillStyle = 'rgba(180,140,70,0.7)';
        ctx.fillRect(cx - 5, ground - H * 0.15, 10, H * 0.15);
        ctx.fillStyle = 'rgba(200,160,80,0.5)';
        ctx.fillRect(cx - 8, ground - H * 0.155, 16, 8);
      }

      ctx.fillStyle = 'rgba(160,110,40,0.3)';
      ctx.beginPath();
      ctx.ellipse(W * 0.15, ground + 10, 100, 25, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(W * 0.7, ground + 15, 140, 30, 0, 0, Math.PI * 2);
      ctx.fill();

      for (const p of particles) {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(200,169,122,${p.opacity})`;
        ctx.fill();
        p.x += p.speed;
        if (p.x > W + 10) p.x = -10;
      }

      raf = requestAnimationFrame(draw);
    };

    draw();
    return () => cancelAnimationFrame(raf);
  }, [active]);
}

export default function AncientEra({ active = false }) {
  const canvasRef = useRef(null);
  useSandCanvas(canvasRef, active);

  return (
    <div className="era-section vignette" id="era-ancient" style={{ background: '#8b4a10', height: '100vh' }}>
      <canvas ref={canvasRef} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} />
      <div className="era-overlay">
        <div className="era-text" style={{ color: 'rgba(255,220,150,0.4)', fontSize: 'clamp(0.8rem, 2vw, 1rem)', letterSpacing: '1em', marginBottom: '1.5rem' }}>
          3000 BC
        </div>
        <h1
          className="era-text"
          style={{
            fontSize: 'clamp(2.5rem, 8vw, 7rem)',
            color: '#f0d090',
            textShadow: '0 0 40px rgba(200,130,20,0.8), 0 4px 20px rgba(0,0,0,0.8)',
            fontWeight: '100',
            textAlign: 'center',
            lineHeight: 1.1,
          }}
        >
          THE DAWN OF<br />CIVILIZATION
        </h1>
        <div style={{ marginTop: '2rem', width: '120px', height: '1px', background: 'linear-gradient(to right, transparent, rgba(200,169,122,0.8), transparent)' }} />
        <p style={{ marginTop: '1.5rem', color: 'rgba(200,169,122,0.5)', fontSize: '0.65rem', letterSpacing: '0.4em' }}>
          SCROLL TO JOURNEY FORWARD
        </p>
      </div>
    </div>
  );
}
