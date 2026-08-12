import { useEffect, useRef } from 'react';
import React from 'react';

function useCollapseCanvas(canvasRef, active) {
  useEffect(() => {
    if (!active) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;

    let time = 0;
    const fragments = [];

    const colors = ['#c8a97a', '#6a7a8a', '#d4a870', '#88ccff', '#00fff0', '#c4b5fd'];
    const types = ['pyramid', 'gear', 'building', 'neon', 'star'];

    for (let i = 0; i < 40; i++) {
      fragments.push({
        x: Math.random() * (canvas.width || 800),
        y: Math.random() * (canvas.height || 600),
        vx: (Math.random() - 0.5) * 0.4,
        vy: (Math.random() - 0.5) * 0.3,
        r: Math.random() * 20 + 5,
        color: colors[i % colors.length],
        rot: Math.random() * Math.PI * 2,
        rotV: (Math.random() - 0.5) * 0.02,
        type: types[i % types.length],
      });
    }

    let raf;
    const draw = () => {
      time += 0.016;
      const W = canvas.width;
      const H = canvas.height;

      ctx.fillStyle = 'rgba(0,0,0,0.15)';
      ctx.fillRect(0, 0, W, H);

      const centerX = W / 2;
      const centerY = H / 2;
      const pulseR = 60 + Math.sin(time * 1.5) * 20;
      const centerGrad = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, pulseR * 3);
      centerGrad.addColorStop(0, `rgba(255,255,255,${0.15 + Math.sin(time) * 0.05})`);
      centerGrad.addColorStop(0.3, 'rgba(200,180,255,0.05)');
      centerGrad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = centerGrad;
      ctx.fillRect(0, 0, W, H);

      ctx.strokeStyle = `rgba(255,255,255,${0.1 + Math.sin(time * 2) * 0.05})`;
      ctx.lineWidth = 0.8;
      for (let r = 0; r < 3; r++) {
        const rad = (pulseR + r * 30);
        ctx.beginPath();
        ctx.arc(centerX, centerY, rad, 0, Math.PI * 2);
        ctx.stroke();
        for (let a = 0; a < 6; a++) {
          const angle = (a / 6) * Math.PI * 2 + time * 0.3;
          ctx.beginPath();
          ctx.moveTo(centerX, centerY);
          ctx.lineTo(centerX + Math.cos(angle) * rad, centerY + Math.sin(angle) * rad);
          ctx.stroke();
        }
      }

      for (const f of fragments) {
        const dx = centerX - f.x;
        const dy = centerY - f.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        f.vx += (dx / dist) * 0.005;
        f.vy += (dy / dist) * 0.005;
        f.x += f.vx;
        f.y += f.vy;
        f.rot += f.rotV;

        ctx.save();
        ctx.translate(f.x, f.y);
        ctx.rotate(f.rot);
        ctx.strokeStyle = f.color;
        ctx.fillStyle = f.color + '44';
        ctx.lineWidth = 1.5;

        if (f.type === 'pyramid') {
          ctx.beginPath();
          ctx.moveTo(0, -f.r);
          ctx.lineTo(-f.r * 0.7, f.r * 0.6);
          ctx.lineTo(f.r * 0.7, f.r * 0.6);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        } else if (f.type === 'gear') {
          ctx.beginPath();
          for (let t = 0; t < 8; t++) {
            const a = (t / 8) * Math.PI * 2;
            const rad = t % 2 === 0 ? f.r : f.r * 0.7;
            ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
          }
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(0, 0, f.r * 0.25, 0, Math.PI * 2);
          ctx.stroke();
        } else if (f.type === 'building') {
          ctx.strokeRect(-f.r * 0.4, -f.r, f.r * 0.8, f.r * 2);
          for (let w = 0; w < 2; w++) {
            for (let h = 0; h < 3; h++) {
              ctx.fillStyle = f.color + '88';
              ctx.fillRect(-f.r * 0.3 + w * f.r * 0.4, -f.r * 0.8 + h * f.r * 0.6, f.r * 0.25, f.r * 0.3);
            }
          }
        } else if (f.type === 'neon') {
          ctx.shadowColor = f.color;
          ctx.shadowBlur = 8;
          ctx.beginPath();
          ctx.arc(0, 0, f.r * 0.8, 0, Math.PI * 1.5);
          ctx.stroke();
          ctx.shadowBlur = 0;
        } else {
          ctx.beginPath();
          for (let s = 0; s < 10; s++) {
            const a = (s / 10) * Math.PI * 2;
            const rad = s % 2 === 0 ? f.r : f.r * 0.4;
            ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
          }
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        }

        ctx.restore();
      }

      for (let c = 0; c < 8; c++) {
        const angle = (c / 8) * Math.PI * 2 + time * 0.2;
        const r = 100 + c * 15;
        const sweep = Math.PI * (0.2 + Math.sin(time * 0.5 + c) * 0.1);
        ctx.strokeStyle = `${colors[c % colors.length]}66`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(centerX, centerY, r, angle, angle + sweep);
        ctx.stroke();
      }

      raf = requestAnimationFrame(draw);
    };

    draw();
    return () => cancelAnimationFrame(raf);
  }, [active]);
}

export default function FinalSection({ active = false }) {
  const canvasRef = useRef(null);
  useCollapseCanvas(canvasRef, active);

  return (
    <div style={{ background: '#000000', position: 'relative', width: '100%', height: '100vh', overflow: 'hidden' }}>
      <canvas ref={canvasRef} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} />
      <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', zIndex: 10, pointerEvents: 'none' }}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.2rem', marginBottom: '2.5rem' }}>
          {['ANCIENT RUINS', 'MEDIEVAL STONE', 'INDUSTRIAL GEARS', 'MODERN LIGHT', 'NEON FUTURES', 'COSMIC VOID'].map((label, i) => (
            <div key={i} className="era-text" style={{
              fontSize: 'clamp(0.45rem, 1.2vw, 0.7rem)',
              color: ['rgba(200,169,122,0.5)', 'rgba(140,160,180,0.5)', 'rgba(200,150,80,0.5)', 'rgba(68,136,255,0.5)', 'rgba(0,255,240,0.5)', 'rgba(167,139,250,0.5)'][i],
              letterSpacing: '0.5em',
            }}>
              {label}
            </div>
          ))}
        </div>

        <div style={{ textAlign: 'center', lineHeight: 1.1 }}>
          {[
            { word: 'PAST', color: 'rgba(200,169,122,0.95)' },
            { word: 'PRESENT', color: 'rgba(68,136,255,0.95)' },
            { word: 'FUTURE', color: 'rgba(0,255,240,0.95)' },
            { word: 'ARE ONE', color: '#ffffff' },
          ].map(({ word, color }, i) => (
            <div key={i} className="era-text final-word" style={{
              fontSize: 'clamp(3rem, 9vw, 8rem)',
              fontWeight: '100',
              color,
              textShadow: i === 3 ? '0 0 60px rgba(255,255,255,0.6)' : undefined,
              display: 'block',
            }}>
              {word}
            </div>
          ))}
        </div>
        <div style={{ marginTop: '3rem', width: '160px', height: '1px', background: 'linear-gradient(to right, transparent, rgba(255,255,255,0.3), transparent)' }} />
      </div>
    </div>
  );
}
