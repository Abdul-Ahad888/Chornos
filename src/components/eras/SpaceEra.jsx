import { useEffect, useRef } from 'react';
import React from 'react';

function useSpaceCanvas(canvasRef, active) {
  useEffect(() => {
    if (!active) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;

    const stars = [];
    const starColors = ['#ffffff', '#aaccff', '#ffccaa', '#ccaaff', '#aaffcc'];
    for (let i = 0; i < 400; i++) {
      stars.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        r: Math.random() * 1.5 + 0.3,
        speed: Math.random() * 0.01,
        phase: Math.random() * Math.PI * 2,
        color: starColors[Math.floor(Math.random() * starColors.length)],
      });
    }

    const ships = [];
    for (let i = 0; i < 3; i++) {
      ships.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height * 0.7,
        vx: (Math.random() * 1.5 + 0.5) * (Math.random() > 0.5 ? 1 : -1),
        vy: (Math.random() - 0.5) * 0.4,
        trail: [],
      });
    }

    let time = 0;
    let raf;

    const draw = () => {
      time += 0.016;
      const W = canvas.width;
      const H = canvas.height;
      ctx.clearRect(0, 0, W, H);

      ctx.fillStyle = '#000005';
      ctx.fillRect(0, 0, W, H);

      const nebulae = [
        { cx: W * 0.2, cy: H * 0.3, rx: W * 0.2, ry: H * 0.15, color: 'rgba(120,60,200,0.06)' },
        { cx: W * 0.7, cy: H * 0.5, rx: W * 0.25, ry: H * 0.2, color: 'rgba(0,100,200,0.05)' },
        { cx: W * 0.5, cy: H * 0.15, rx: W * 0.3, ry: H * 0.1, color: 'rgba(200,60,120,0.04)' },
        { cx: W * 0.85, cy: H * 0.25, rx: W * 0.15, ry: H * 0.2, color: 'rgba(60,200,120,0.04)' },
      ];
      for (const n of nebulae) {
        const grad = ctx.createRadialGradient(n.cx, n.cy, 0, n.cx, n.cy, Math.max(n.rx, n.ry));
        grad.addColorStop(0, n.color);
        grad.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.ellipse(n.cx, n.cy, n.rx, n.ry, time * 0.02, 0, Math.PI * 2);
        ctx.fill();
      }

      for (const s of stars) {
        const alpha = 0.4 + Math.sin(time * s.speed * 50 + s.phase) * 0.4;
        ctx.globalAlpha = alpha;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fillStyle = s.color;
        ctx.fill();
        ctx.globalAlpha = 1;

        if (s.r > 1.2) {
          ctx.globalAlpha = alpha * 0.5;
          ctx.strokeStyle = s.color;
          ctx.lineWidth = 0.5;
          ctx.beginPath();
          ctx.moveTo(s.x - s.r * 3, s.y);
          ctx.lineTo(s.x + s.r * 3, s.y);
          ctx.moveTo(s.x, s.y - s.r * 3);
          ctx.lineTo(s.x, s.y + s.r * 3);
          ctx.stroke();
          ctx.globalAlpha = 1;
        }
      }

      const drawPlanet = (cx, cy, r, color, ringColor) => {
        const grad = ctx.createRadialGradient(cx - r * 0.3, cy - r * 0.3, r * 0.1, cx, cy, r);
        grad.addColorStop(0, 'rgba(255,255,255,0.15)');
        grad.addColorStop(0.3, color);
        grad.addColorStop(1, 'rgba(0,0,0,0.7)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.fill();

        if (ringColor) {
          ctx.save();
          ctx.translate(cx, cy);
          ctx.scale(1, 0.3);
          ctx.strokeStyle = ringColor;
          ctx.lineWidth = r * 0.25;
          ctx.globalAlpha = 0.45;
          ctx.beginPath();
          ctx.arc(0, 0, r * 1.8, 0, Math.PI * 2);
          ctx.stroke();
          ctx.globalAlpha = 1;
          ctx.restore();
        }
      };

      drawPlanet(W * 0.15, H * 0.25, H * 0.08, '#aa7744', '#cc9966');
      drawPlanet(W * 0.8, H * 0.35, H * 0.05, '#445580', undefined);
      drawPlanet(W * 0.55, H * 0.72, H * 0.06, '#336655', '#44aa77');

      const sunGrad = ctx.createRadialGradient(W, 0, 0, W, 0, W * 0.4);
      sunGrad.addColorStop(0, 'rgba(255,240,180,0.4)');
      sunGrad.addColorStop(0.3, 'rgba(255,200,100,0.1)');
      sunGrad.addColorStop(1, 'rgba(255,150,0,0)');
      ctx.fillStyle = sunGrad;
      ctx.fillRect(W * 0.6, 0, W * 0.4, H * 0.4);

      for (const ship of ships) {
        ship.trail.push({ x: ship.x, y: ship.y });
        if (ship.trail.length > 20) ship.trail.shift();

        ship.x += ship.vx;
        ship.y += ship.vy;
        if (ship.x < -20) ship.x = W + 20;
        if (ship.x > W + 20) ship.x = -20;
        if (ship.y < 0 || ship.y > H * 0.8) ship.vy *= -1;

        for (let t = 0; t < ship.trail.length; t++) {
          const alpha = (t / ship.trail.length) * 0.4;
          ctx.beginPath();
          ctx.arc(ship.trail[t].x, ship.trail[t].y, 1, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(100,200,255,${alpha})`;
          ctx.fill();
        }

        ctx.fillStyle = '#c0c8d8';
        ctx.save();
        ctx.translate(ship.x, ship.y);
        ctx.rotate(Math.atan2(ship.vy, ship.vx));
        ctx.beginPath();
        ctx.moveTo(10, 0);
        ctx.lineTo(-8, -4);
        ctx.lineTo(-8, 4);
        ctx.closePath();
        ctx.fill();
        ctx.restore();

        const engGrad = ctx.createRadialGradient(ship.x, ship.y, 0, ship.x, ship.y, 8);
        engGrad.addColorStop(0, 'rgba(0,180,255,0.7)');
        engGrad.addColorStop(1, 'rgba(0,100,255,0)');
        ctx.fillStyle = engGrad;
        ctx.beginPath();
        ctx.arc(ship.x, ship.y, 8, 0, Math.PI * 2);
        ctx.fill();
      }

      raf = requestAnimationFrame(draw);
    };

    draw();
    return () => cancelAnimationFrame(raf);
  }, [active]);
}

export default function SpaceEra({ active = false }) {
  const canvasRef = useRef(null);
  useSpaceCanvas(canvasRef, active);

  return (
    <div className="era-section" id="era-space" style={{ background: '#000005', height: '100vh' }}>
      <canvas ref={canvasRef} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} />
      <div className="era-overlay">
        <div className="era-text" style={{ color: 'rgba(167,139,250,0.3)', fontSize: 'clamp(0.8rem, 2vw, 1rem)', letterSpacing: '1em', marginBottom: '1.5rem' }}>
          3000+
        </div>
        <h1
          className="era-text"
          style={{
            fontSize: 'clamp(2.5rem, 8vw, 7rem)',
            color: '#c4b5fd',
            textShadow: '0 0 40px rgba(167,139,250,0.7), 0 0 80px rgba(167,139,250,0.3)',
            fontWeight: '100',
            textAlign: 'center',
            lineHeight: 1.1,
          }}
        >
          BEYOND THE<br />INFINITE
        </h1>
        <div style={{ marginTop: '2rem', width: '120px', height: '1px', background: 'linear-gradient(to right, transparent, rgba(167,139,250,0.8), transparent)' }} />
      </div>
    </div>
  );
}
