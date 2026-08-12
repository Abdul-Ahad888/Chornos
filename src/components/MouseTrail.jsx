import { useEffect, useRef } from 'react';
import React from 'react';

export default function MouseTrail() {
  const trailRef = useRef([]);
  const mouseRef = useRef({ x: -100, y: -100 });

  useEffect(() => {
    const isTouch =
      window.matchMedia('(hover: none), (pointer: coarse)').matches;

    const reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    if (isTouch || reducedMotion) return;

    const container = document.createElement('div');

    container.style.cssText =
      'position:fixed;inset:0;z-index:9996;pointer-events:none;contain:strict;';

    document.body.appendChild(container);

    // Fewer DOM nodes = much less style/compositing work.
    const TRAIL_LENGTH = 10;

    for (let i = 0; i < TRAIL_LENGTH; i++) {
      const el = document.createElement('div');
      const size = Math.max(2, (TRAIL_LENGTH - i) * 2);

      el.className = 'mouse-trail';
      el.style.cssText = `
        position: fixed;
        left: 0;
        top: 0;
        width: ${size}px;
        height: ${size}px;
        border-radius: 50%;
        opacity: 0;
        pointer-events: none;
        will-change: transform, opacity;
        background: rgba(200,169,122,0.7);
      `;

      container.appendChild(el);

      trailRef.current.push({
        x: -100,
        y: -100,
        size,
        el,
      });
    }

    const handleMouseMove = (e) => {
      mouseRef.current.x = e.clientX;
      mouseRef.current.y = e.clientY;
    };

    let raf = 0;
    let lastTime = 0;
    let hue = 0;

    const animate = (time) => {
      const dt = Math.min(
        (time - (lastTime || time)) / 16.667,
        2
      );

      lastTime = time;
      hue = (hue + 0.8 * dt) % 360;

      const trail = trailRef.current;

      for (let i = trail.length - 1; i > 0; i--) {
        // Smooth the trail instead of copying coordinates directly.
        const previous = trail[i - 1];
        const dot = trail[i];

        dot.x += (previous.x - dot.x) * Math.min(1, 0.35 * dt);
        dot.y += (previous.y - dot.y) * Math.min(1, 0.35 * dt);
      }

      trail[0].x +=
        (mouseRef.current.x - trail[0].x) *
        Math.min(1, 0.65 * dt);

      trail[0].y +=
        (mouseRef.current.y - trail[0].y) *
        Math.min(1, 0.65 * dt);

      for (let i = 0; i < trail.length; i++) {
        const dot = trail[i];
        const opacity =
          ((TRAIL_LENGTH - i) / TRAIL_LENGTH) * 0.42;

        dot.el.style.transform =
          `translate3d(${dot.x - dot.size / 2}px, ${dot.y - dot.size / 2}px, 0)`;

        dot.el.style.opacity = opacity;

        // One simple color update; no box-shadow repaint every frame.
        dot.el.style.background =
          `hsla(${(hue + i * 8) % 360}, 80%, 72%, ${opacity})`;
      }

      raf = requestAnimationFrame(animate);
    };

    document.addEventListener('mousemove', handleMouseMove, {
      passive: true,
    });

    raf = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener('mousemove', handleMouseMove);
      container.remove();
      trailRef.current = [];
    };
  }, []);

  return null;
}
