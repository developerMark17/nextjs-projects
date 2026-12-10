'use client';

import { useState, useRef, useCallback } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { SplineScene } from '@/components/ui/splite';
import { Card } from '@/components/ui/card';
import { Spotlight } from '@/components/ui/spotlight';

// Candidate object names to try emitting events on in the Spline scene
const WAVE_TARGETS = ['Robot', 'robot', 'RightArm', 'RightHand', 'Arm_R', 'Hand_R', 'Bone_R'];
const WAVE_COOLDOWN_MS = 2200;

export function SplineSceneBasic() {
  const [glow, setGlow] = useState({ x: 50, y: 50 });
  const [waving, setWaving] = useState(false);
  const [showHello, setShowHello] = useState(false);
  const splineApp = useRef(null);
  const waveTimer = useRef(null);
  const lastWave = useRef(0);

  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);

  const rotateX = useSpring(useTransform(pointerY, [-0.5, 0.5], [8, -8]), {
    stiffness: 140, damping: 24, mass: 0.8,
  });
  const rotateY = useSpring(useTransform(pointerX, [-0.5, 0.5], [-12, 12]), {
    stiffness: 140, damping: 24, mass: 0.8,
  });
  const translateX = useSpring(useTransform(pointerX, [-0.5, 0.5], [-12, 12]), {
    stiffness: 120, damping: 22,
  });
  const translateY = useSpring(useTransform(pointerY, [-0.5, 0.5], [-9, 9]), {
    stiffness: 120, damping: 22,
  });

  const triggerWave = useCallback(() => {
    const now = Date.now();
    if (waving || now - lastWave.current < WAVE_COOLDOWN_MS) return;
    lastWave.current = now;
    setWaving(true);
    setShowHello(true);

    // Try to trigger built-in Spline scene animations
    if (splineApp.current) {
      WAVE_TARGETS.forEach((name) => {
        try { splineApp.current.emitEvent('mouseHover', name); } catch (_) {}
        try { splineApp.current.emitEvent('mouseDown', name); } catch (_) {}
      });
    }

    clearTimeout(waveTimer.current);
    waveTimer.current = setTimeout(() => {
      setWaving(false);
      setTimeout(() => setShowHello(false), 500);
    }, 1400);
  }, [waving]);

  const handlePointerMove = (event) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width;
    const y = (event.clientY - rect.top) / rect.height;

    pointerX.set(x - 0.5);
    pointerY.set(y - 0.5);
    setGlow({ x: x * 100, y: y * 100 });

    // Right-hand zone: right half, upper-mid torso height
    if (x > 0.52 && y > 0.22 && y < 0.72) {
      triggerWave();
    }
  };

  const handlePointerLeave = () => {
    pointerX.set(0);
    pointerY.set(0);
    setGlow({ x: 50, y: 50 });
  };

  const handleSplineLoad = useCallback((app) => {
    splineApp.current = app;
  }, []);

  return (
    <motion.div
      className="h-full w-full"
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      style={{ perspective: 1200 }}
    >
      <Card className="spline-hero-card relative h-full w-full overflow-hidden border-white/10 bg-[#050505]/95 text-white shadow-[0_0_90px_rgba(255,106,0,0.24)]">
        <Spotlight className="-top-44 left-0 md:left-56 md:-top-24" fill="#ff6a00" />
        <Spotlight className="-bottom-52 right-[-220px]" fill="#ff2d55" />

        {/* Hello bubble — appears near robot's right hand */}
        <motion.div
          aria-live="polite"
          className="pointer-events-none absolute right-[14%] top-[16%] z-30"
          initial={{ opacity: 0, scale: 0.5, y: 12 }}
          animate={
            showHello
              ? { opacity: 1, scale: 1, y: 0 }
              : { opacity: 0, scale: 0.5, y: 12 }
          }
          transition={{ type: 'spring', stiffness: 300, damping: 22 }}
        >
          <div className="flex items-center gap-2 rounded-2xl border border-white/20 bg-white/10 px-4 py-2 text-sm font-bold text-white shadow-[0_0_24px_rgba(255,106,0,0.5)] backdrop-blur-md">
            <motion.span
              animate={
                waving
                  ? { rotate: [0, -20, 20, -20, 20, -10, 0] }
                  : { rotate: 0 }
              }
              transition={{ duration: 0.9, ease: 'easeInOut' }}
              style={{ display: 'inline-block', transformOrigin: '70% 80%' }}
            >
              👋
            </motion.span>
            Hello!
          </div>
        </motion.div>

        <motion.div
          className="relative h-full w-full"
          style={{ rotateX, rotateY, x: translateX, y: translateY, transformStyle: 'preserve-3d' }}
        >
          {/* Cursor follow glow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-10"
            style={{
              background: `radial-gradient(circle at ${glow.x}% ${glow.y}%, rgba(255,106,0,0.32), rgba(255,45,85,0.12) 22%, transparent 54%)`,
            }}
          />

          {/* Right-hand wave glow pulse */}
          <motion.div
            aria-hidden="true"
            className="pointer-events-none absolute right-0 top-0 z-[13] h-full w-1/2"
            animate={
              waving
                ? {
                    background: [
                      'radial-gradient(circle at 65% 38%, rgba(255,106,0,0.0) 0%, transparent 55%)',
                      'radial-gradient(circle at 65% 38%, rgba(255,106,0,0.55) 0%, rgba(255,45,85,0.25) 28%, transparent 55%)',
                      'radial-gradient(circle at 65% 38%, rgba(255,106,0,0.2) 0%, transparent 55%)',
                      'radial-gradient(circle at 65% 38%, rgba(255,106,0,0.5) 0%, rgba(255,45,85,0.22) 28%, transparent 55%)',
                      'radial-gradient(circle at 65% 38%, rgba(255,106,0,0.0) 0%, transparent 55%)',
                    ],
                  }
                : {}
            }
            transition={{ duration: 1.1, ease: 'easeInOut' }}
          />

          <div className="pointer-events-none absolute inset-0 z-[11] bg-[linear-gradient(180deg,rgba(255,255,255,0.06),transparent_25%,transparent_75%,rgba(255,255,255,0.05))]" />
          <div className="pointer-events-none absolute inset-0 z-[12] bg-[radial-gradient(circle_at_50%_10%,rgba(255,255,255,0.11),transparent_38%)]" />

          <div className="relative h-full w-full">
            <SplineScene
              scene="https://prod.spline.design/kZDDjO5HuC9GJUM2/scene.splinecode"
              className="h-full w-full"
              onLoad={handleSplineLoad}
            />
          </div>
        </motion.div>
      </Card>
    </motion.div>
  );
}
