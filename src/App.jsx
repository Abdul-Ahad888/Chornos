import { useCallback, useEffect, useRef, useState } from 'react';
import React from 'react';
import gsap from 'gsap';

import Loader from './components/Loader.jsx';
import TimelineNav from './components/TimelineNav.jsx';

import AncientEra from './components/eras/AncientEra.jsx';
import MedievalEra from './components/eras/MedievalEra.jsx';
import IndustrialEra from './components/eras/IndustrialEra.jsx';
import ModernEra from './components/eras/ModernEra.jsx';
import FutureEra from './components/eras/FutureEra.jsx';
import SpaceEra from './components/eras/SpaceEra.jsx';

import FinalSection from './components/FinalSection.jsx';
import CreditsSection from './components/CreditsSection.jsx';

import MouseTrail from './components/MouseTrail.jsx';
import ParticleCanvas from './components/ParticleCanvas.jsx';

const SECTIONS = [
  { id: 'ancient', label: '3000 BC', transition: 'sand-to-stone'},
  { id: 'medieval', label: '1200 AD', transition: 'stone-to-gears'},
  { id: 'industrial', label: '1850', transition: 'gears-to-electric'},
  { id: 'modern', label: '2026', transition: 'electric-to-glitch'},
  { id: 'future', label: '2150', transition: 'glitch-to-stars'},
  { id: 'space', label: '3000', transition: 'dissolve'},
  { id: 'final', label: '∞', transition: 'none'},
  { id: 'credits', label: '', transition: 'none'},
];

const TRANSITION_STYLES = {
  'sand-to-stone': {
    background:
      'linear-gradient(90deg, rgba(200,169,122,0.7) 0%, rgba(100,80,50,0.85) 50%, rgba(70,70,80,0.7) 100%)',
  },

  'stone-to-gears': {
    background:
      'repeating-linear-gradient(45deg, rgba(80,60,40,0.7) 0px, rgba(80,60,40,0.7) 4px, rgba(40,30,20,0.85) 4px, rgba(40,30,20,0.85) 8px)',
  },

  'gears-to-electric': {
    background:
      'radial-gradient(ellipse at center, rgba(255,255,255,0.9) 0%, rgba(68,136,255,0.6) 40%, transparent 70%)',
  },

  'electric-to-glitch': {
    background:
      'linear-gradient(90deg, rgba(0,255,240,0.4) 0%, rgba(255,0,110,0.4) 50%, rgba(0,255,240,0.4) 100%)',
    mixBlendMode: 'screen',
  },

  'glitch-to-stars': {
    background:
      'radial-gradient(circle at center, rgba(167,139,250,0.5) 0%, rgba(0,0,5,0.9) 70%)',
  },

  dissolve: {
    background:
      'radial-gradient(circle at center, rgba(255,255,255,0.6) 0%, rgba(167,139,250,0.3) 40%, transparent 70%)',
  },
};

export default function App() {
  const [loaded, setLoaded] = useState(false);
  const [currentSection, setCurrentSection] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);

  const containerRef = useRef(null);
  const transitionRef = useRef(null);
  const touchStartY = useRef(0);
  const wheelAccumulator = useRef(0);

  const activeEra = SECTIONS[currentSection]?.id;

  const goToSection = useCallback(
    (target) => {
      if (isAnimating) return;

      const clamped = Math.max(
        0,
        Math.min(SECTIONS.length - 1, target)
      );

      if (clamped === currentSection) return;

      setIsAnimating(true);

      const direction =
        clamped > currentSection ? 'forward' : 'backward';

      const transitionType =
        direction === 'forward'
          ? SECTIONS[currentSection].transition
          : SECTIONS[clamped].transition;

      // Transition overlay
      if (
        transitionRef.current &&
        transitionType !== 'none' &&
        TRANSITION_STYLES[transitionType]
      ) {
        const overlay = transitionRef.current;

        Object.assign(
          overlay.style,
          TRANSITION_STYLES[transitionType]
        );

        gsap.killTweensOf(overlay);

        gsap
          .timeline()
          .fromTo(
            overlay,
            { opacity: 0 },
            {
              opacity: 1,
              duration: 0.35,
              ease: 'power2.in',
            }
          )
          .to(overlay, {
            opacity: 0,
            duration: 0.5,
            ease: 'power2.out',
            delay: 0.15,
          });
      }

      // Move main container
      if (containerRef.current) {
        gsap.to(containerRef.current, {
          y: `-${clamped * 100}vh`,
          duration: 0.82,
          ease: 'power3.inOut',
          overwrite: 'auto',
          force3D: true,

          onComplete: () => {
            setIsAnimating(false);
            wheelAccumulator.current = 0;
          },
        });
      }

      // Animate section heading
      const sectionEl =
        containerRef.current?.children[clamped];

      if (sectionEl) {
        const h1 = sectionEl.querySelector('h1');

        if (h1) {
          gsap.fromTo(
            h1,
            {
              opacity: 0,
              y: 60,
            },
            {
              opacity: 1,
              y: 0,
              duration: 1,
              delay: 0.3,
              ease: 'power3.out',
            }
          );
        }

        const finalWords =
          sectionEl.querySelectorAll('.final-word');

        finalWords.forEach((word, i) => {
          gsap.fromTo(
            word,
            {
              opacity: 0,
              y: 50,
              scale: 0.9,
            },
            {
              opacity: 1,
              y: 0,
              scale: 1,
              duration: 0.8,
              delay: 0.3 + i * 0.15,
              ease: 'power3.out',
            }
          );
        });
      }

      setCurrentSection(clamped);
    },
    [currentSection, isAnimating]
  );

  // Mouse wheel navigation
  useEffect(() => {
    if (!loaded) return;

    const handleWheel = (e) => {
      e.preventDefault();

      if (isAnimating) return;

      wheelAccumulator.current += e.deltaY;

      const threshold = 30;

      if (wheelAccumulator.current > threshold) {
        wheelAccumulator.current = 0;
        goToSection(currentSection + 1);
      } else if (wheelAccumulator.current < -threshold) {
        wheelAccumulator.current = 0;
        goToSection(currentSection - 1);
      }
    };

    window.addEventListener('wheel', handleWheel, {
      passive: false,
    });

    return () => {
      window.removeEventListener('wheel', handleWheel);
    };
  }, [
    loaded,
    currentSection,
    isAnimating,
    goToSection,
  ]);

  // Keyboard navigation
  useEffect(() => {
    if (!loaded) return;

    const handleKey = (e) => {
      if (isAnimating) return;

      if (
        e.key === 'ArrowDown' ||
        e.key === 'PageDown' ||
        e.key === ' '
      ) {
        e.preventDefault();
        goToSection(currentSection + 1);
      } else if (
        e.key === 'ArrowUp' ||
        e.key === 'PageUp'
      ) {
        e.preventDefault();
        goToSection(currentSection - 1);
      } else if (e.key === 'Home') {
        e.preventDefault();
        goToSection(0);
      } else if (e.key === 'End') {
        e.preventDefault();
        goToSection(SECTIONS.length - 1);
      }
    };

    window.addEventListener('keydown', handleKey);

    return () => {
      window.removeEventListener('keydown', handleKey);
    };
  }, [
    loaded,
    currentSection,
    isAnimating,
    goToSection,
  ]);

  // Touch navigation
  useEffect(() => {
    if (!loaded) return;

    const handleTouchStart = (e) => {
      touchStartY.current = e.touches[0].clientY;
    };

    const handleTouchEnd = (e) => {
      if (isAnimating) return;

      const delta =
        touchStartY.current -
        e.changedTouches[0].clientY;

      if (Math.abs(delta) > 50) {
        if (delta > 0) {
          goToSection(currentSection + 1);
        } else {
          goToSection(currentSection - 1);
        }
      }
    };

    window.addEventListener(
      'touchstart',
      handleTouchStart,
      { passive: true }
    );

    window.addEventListener(
      'touchend',
      handleTouchEnd,
      { passive: true }
    );

    return () => {
      window.removeEventListener(
        'touchstart',
        handleTouchStart
      );

      window.removeEventListener(
        'touchend',
        handleTouchEnd
      );
    };
  }, [
    loaded,
    currentSection,
    isAnimating,
    goToSection,
  ]);

  const handleLoaderComplete = () => {
    setLoaded(true);
  };

  return (
    <>
      <div className="grain-overlay" />

      <MouseTrail />

      <ParticleCanvas />

      {/* Transition overlay */}
      <div
        ref={transitionRef}
        style={{
          position: 'fixed',
          inset: 0,
          zIndex: 500,
          pointerEvents: 'none',
          opacity: 0,
        }}
      />

      {/* Loading screen */}
      {!loaded && (
        <Loader onComplete={handleLoaderComplete} />
      )}

      {loaded && (
        <>
          <TimelineNav
            activeEra={activeEra}
            onJump={goToSection}
          />

          {/* Scroll hint */}
          {currentSection === 0 && (
            <div className="scroll-hint">
              <div
                style={{
                  fontSize: '0.6rem',
                  letterSpacing: '0.4em',
                  color: 'rgba(255,255,255,0.4)',
                }}
              >
                SCROLL TO TRAVEL
              </div>

              <div
                style={{
                  width: '1px',
                  height: '30px',
                  background:
                    'rgba(255,255,255,0.2)',
                }}
              />
            </div>
          )}

          {/* Main sections */}
          <div
            ref={containerRef}
            style={{
              position: 'fixed',
              inset: 0,
              width: '100%',
              willChange: 'transform',
            }}
          >
            <div
              className="era-section"
              id="era-ancient"
              style={{ height: '100vh' }}
            >
              <AncientEra active={currentSection === 0} />
            </div>

            <div
              className="era-section"
              id="era-medieval"
              style={{ height: '100vh' }}
            >
              <MedievalEra active={currentSection === 1} />
            </div>

            <div
              className="era-section"
              id="era-industrial"
              style={{ height: '100vh' }}
            >
              <IndustrialEra active={currentSection === 2} />
            </div>

            <div
              className="era-section"
              id="era-modern"
              style={{ height: '100vh' }}
            >
              <ModernEra active={currentSection === 3} />
            </div>

            <div
              className="era-section"
              id="era-future"
              style={{ height: '100vh' }}
            >
              <FutureEra active={currentSection === 4} />
            </div>

            <div
              className="era-section"
              id="era-space"
              style={{ height: '100vh' }}
            >
              <SpaceEra active={currentSection === 5} />
            </div>

            <div
              className="era-section"
              id="era-final"
              style={{ height: '100vh' }}
            >
              <FinalSection active={currentSection === 6} />
            </div>

            <div
              className="era-section"
              id="era-credits"
              style={{ height: '100vh' }}
            >
              <CreditsSection />
            </div>
          </div>
        </>
      )}

      <style>{`
        body {
          overflow: hidden;
        }
      `}</style>
    </>
  );
}