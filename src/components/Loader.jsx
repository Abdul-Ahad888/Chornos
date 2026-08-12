import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';

export default function Loader({ onComplete }) {
  const wrapperRef = useRef(null);
  const portalRef = useRef(null);
  const portalGlowRef = useRef(null);
  const ringsRef = useRef(null);
  const textRef = useRef(null);
  const statusRef = useRef(null);

  const messages = [
    'Calibrating Timeline...',
    'Initializing Temporal Matrix...',
    'Synchronizing Era Frequencies...',
    'Opening Temporal Gateway...',
  ];

  useEffect(() => {
    const wrapper = wrapperRef.current;
    const portal = portalRef.current;
    const glow = portalGlowRef.current;
    const rings = ringsRef.current;
    const text = textRef.current;
    const status = statusRef.current;

    if (!wrapper || !portal || !glow || !rings || !text || !status) {
      return;
    }

    let msgIndex = 0;
    let messageTimer;
    let completed = false;

    /*
      ----------------------------------------------------
      MESSAGE ROTATION
      ----------------------------------------------------
    */

    const changeMessage = () => {
      if (!status) return;

      gsap.to(status, {
        opacity: 0,
        duration: 0.15,
        ease: 'power1.out',
        onComplete: () => {
          msgIndex = (msgIndex + 1) % messages.length;
          status.textContent = messages[msgIndex];

          gsap.to(status, {
            opacity: 1,
            duration: 0.15,
            ease: 'power1.out',
          });
        },
      });
    };

    messageTimer = setInterval(changeMessage, 750);

    /*
      ----------------------------------------------------
      INITIAL STATE
      ----------------------------------------------------
    */

    gsap.set(portal, {
      scale: 0.85,
      opacity: 0.75,
      force3D: true,
    });

    gsap.set(glow, {
      scale: 0.85,
      opacity: 0.5,
      force3D: true,
    });

    gsap.set(rings, {
      scale: 0.96,
      opacity: 0.8,
      force3D: true,
    });

    /*
      ----------------------------------------------------
      SUBTLE PORTAL MOVEMENT
      ----------------------------------------------------
      Very small animation instead of continuously
      scaling a huge glowing element.
    */

    const idlePortal = gsap.to([portal, glow], {
      scale: 1.05,
      duration: 1.6,
      repeat: -1,
      yoyo: true,
      ease: 'sine.inOut',
    });

    /*
      ----------------------------------------------------
      RING ROTATION
      ----------------------------------------------------
      GSAP transforms are cheaper than repeatedly
      changing layout properties.
    */

    const ringRotation = gsap.to(rings, {
      rotation: 360,
      duration: 18,
      repeat: -1,
      ease: 'none',
      force3D: true,
    });

    /*
      ----------------------------------------------------
      LOADER EXIT
      ----------------------------------------------------
      
      IMPORTANT:
      Do NOT scale the portal to 20x.

      Instead:
      1. brighten slightly
      2. scale only ~1.8x
      3. fade
      4. fade entire loader

      This prevents the giant rasterized yellow boom.
    */

    const tl = gsap.timeline({
      delay: 2.2,
      defaults: {
        overwrite: 'auto',
      },
    });

    tl.to(
      [portal, glow],
      {
        scale: 1.45,
        opacity: 0,
        duration: 0.65,
        ease: 'power2.inOut',
        force3D: true,
      },
      0
    )

      .to(
        rings,
        {
          scale: 1.12,
          opacity: 0,
          duration: 0.55,
          ease: 'power2.out',
          force3D: true,
        },
        0
      )

      .to(
        text,
        {
          opacity: 0,
          y: 10,
          duration: 0.35,
          ease: 'power2.out',
          force3D: true,
        },
        0.08
      )

      .to(
        wrapper,
        {
          opacity: 0,
          duration: 0.45,
          ease: 'power2.inOut',
          onComplete: () => {
            if (completed) return;

            completed = true;

            clearInterval(messageTimer);
            idlePortal.kill();
            ringRotation.kill();

            if (onComplete) {
              onComplete();
            }
          },
        },
        0.45
      );

    return () => {
      clearInterval(messageTimer);
      idlePortal.kill();
      ringRotation.kill();
      tl.kill();
    };
  }, [onComplete]);

  /*
    ------------------------------------------------------
    PARTICLES
    ------------------------------------------------------
    Static particles with very subtle opacity animation.
    
    No per-particle GSAP.
    No canvas.
    No box-shadow.
  */

  const particles = Array.from({ length: 28 }, (_, i) => {
    const left = ((i * 37.17) % 100).toFixed(2);
    const top = ((i * 61.31) % 100).toFixed(2);
    const size = 1 + (i % 3) * 0.5;
    const delay = (i % 6) * 0.35;
    const duration = 2.5 + (i % 4) * 0.5;

    return (
      <div
        key={i}
        style={{
          position: 'absolute',
          width: `${size}px`,
          height: `${size}px`,
          left: `${left}%`,
          top: `${top}%`,
          borderRadius: '50%',
          background: 'rgba(200,169,122,0.55)',
          opacity: 0.25,
          animation: `loaderParticle ${duration}s ease-in-out ${delay}s infinite alternate`,
          willChange: 'opacity',
        }}
      />
    );
  });

  return (
    <div
      ref={wrapperRef}
      style={{
        position: 'fixed',
        inset: 0,
        background: '#000',
        zIndex: 9999,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexDirection: 'column',
        overflow: 'hidden',
        isolation: 'isolate',
      }}
    >
      {/* ----------------------------------------------
          LIGHTWEIGHT PARTICLES
      ---------------------------------------------- */}

      <div
        style={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
        }}
      >
        {particles}
      </div>

      {/* ----------------------------------------------
          OUTER RINGS
      ---------------------------------------------- */}

      <svg
        ref={ringsRef}
        width="320"
        height="320"
        viewBox="0 0 320 320"
        style={{
          position: 'absolute',
          width: 'min(320px, 70vw)',
          height: 'min(320px, 70vw)',
          opacity: 0.55,
          transformOrigin: 'center',
          willChange: 'transform, opacity',
          backfaceVisibility: 'hidden',
        }}
      >
        {/* Outer ring */}
        <circle
          cx="160"
          cy="160"
          r="120"
          fill="none"
          stroke="rgba(200,169,122,0.35)"
          strokeWidth="1.5"
          strokeDasharray="10 8"
        />

        {/* Outer markers */}
        {Array.from({ length: 12 }).map((_, i) => {
          const angle = (i / 12) * Math.PI * 2;

          return (
            <rect
              key={`outer-${i}`}
              x="-4"
              y="-12"
              width="8"
              height="12"
              rx="2"
              fill="rgba(200,169,122,0.5)"
              transform={`
                translate(
                  ${160 + 128 * Math.cos(angle)},
                  ${160 + 128 * Math.sin(angle)}
                )
                rotate(${(angle * 180) / Math.PI + 90})
              `}
            />
          );
        })}

        {/* Middle ring */}
        <circle
          cx="160"
          cy="160"
          r="75"
          fill="none"
          stroke="rgba(200,169,122,0.45)"
          strokeWidth="1.5"
          strokeDasharray="8 6"
        />

        {/* Inner ring */}
        <circle
          cx="160"
          cy="160"
          r="38"
          fill="none"
          stroke="rgba(200,169,122,0.5)"
          strokeWidth="1"
          strokeDasharray="5 4"
        />
      </svg>

      {/* ----------------------------------------------
          PORTAL GLOW
          
          Separated from the main portal so we can
          fade it without scaling a giant shadow.
      ---------------------------------------------- */}

      <div
        ref={portalGlowRef}
        style={{
          position: 'absolute',
          width: '180px',
          height: '180px',
          borderRadius: '50%',
          background:
            'radial-gradient(circle, rgba(200,169,122,0.28) 0%, rgba(200,169,122,0.12) 35%, transparent 70%)',
          opacity: 0.5,
          willChange: 'transform, opacity',
          transform: 'translateZ(0)',
          pointerEvents: 'none',
        }}
      />

      {/* ----------------------------------------------
          MAIN PORTAL
          
          NO HUGE BOX SHADOW
          NO SCALE 20
      ---------------------------------------------- */}

      <div
        ref={portalRef}
        style={{
          position: 'absolute',
          width: '120px',
          height: '120px',
          borderRadius: '50%',
          background:
            'radial-gradient(circle, rgba(255,220,150,0.75) 0%, rgba(200,169,122,0.35) 35%, rgba(139,105,20,0.12) 58%, transparent 72%)',
          opacity: 0.75,
          willChange: 'transform, opacity',
          transform: 'translateZ(0)',
          backfaceVisibility: 'hidden',
          pointerEvents: 'none',
        }}
      />

      {/* ----------------------------------------------
          CLOCK
      ---------------------------------------------- */}

      <div
        style={{
          position: 'absolute',
          width: '100px',
          height: '100px',
          transform: 'translateZ(0)',
        }}
      >
        <div
          style={{
            position: 'absolute',
            width: '2px',
            height: '30px',
            background: 'rgba(200,169,122,0.8)',
            bottom: '50%',
            left: '50%',
            borderRadius: '2px',
            transformOrigin: 'bottom center',
            animation: 'clockTick 12s linear infinite',
          }}
        />

        <div
          style={{
            position: 'absolute',
            width: '1.5px',
            height: '40px',
            background: 'rgba(200,169,122,0.9)',
            bottom: '50%',
            left: '50%',
            borderRadius: '2px',
            transformOrigin: 'bottom center',
            animation: 'clockTick 2s linear infinite',
          }}
        />

        <div
          style={{
            position: 'absolute',
            width: '1px',
            height: '42px',
            background: 'rgba(255,80,80,0.8)',
            bottom: '50%',
            left: '50%',
            borderRadius: '1px',
            transformOrigin: 'bottom center',
            animation: 'clockTick 1s linear infinite',
          }}
        />

        <div
          style={{
            position: 'absolute',
            inset: 0,
            border: '1px solid rgba(200,169,122,0.25)',
            borderRadius: '50%',
          }}
        />

        <div
          style={{
            position: 'absolute',
            width: '6px',
            height: '6px',
            background: 'rgba(200,169,122,0.9)',
            borderRadius: '50%',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
          }}
        />
      </div>

      {/* ----------------------------------------------
          STATUS
      ---------------------------------------------- */}

      <div
        ref={textRef}
        style={{
          position: 'absolute',
          bottom: '5rem',
          textAlign: 'center',
          willChange: 'transform, opacity',
          transform: 'translateZ(0)',
        }}
      >
        <div
          ref={statusRef}
          style={{
            fontSize: '0.75rem',
            letterSpacing: '0.3em',
            color: 'rgba(200,169,122,0.8)',
            fontFamily: 'Courier New, monospace',
            whiteSpace: 'nowrap',
          }}
        >
          Calibrating Timeline...
        </div>

        <div
          style={{
            display: 'flex',
            gap: '0.5rem',
            justifyContent: 'center',
            marginTop: '1rem',
          }}
        >
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              style={{
                width: '4px',
                height: '4px',
                borderRadius: '50%',
                background: 'rgba(200,169,122,0.6)',
                animation: `loaderParticle 1.2s ease-in-out ${
                  i * 0.15
                }s infinite alternate`,
              }}
            />
          ))}
        </div>
      </div>

      {/* ----------------------------------------------
          LOADER CSS
      ---------------------------------------------- */}

      <style>
        {`
          @keyframes loaderParticle {
            from {
              opacity: 0.15;
            }
            to {
              opacity: 0.65;
            }
          }

          @keyframes clockTick {
            from {
              transform: rotate(0deg);
            }
            to {
              transform: rotate(360deg);
            }
          }

          @media (prefers-reduced-motion: reduce) {
            * {
              animation-duration: 0.001ms !important;
              animation-iteration-count: 1 !important;
            }
          }
        `}
      </style>
    </div>
  );
}