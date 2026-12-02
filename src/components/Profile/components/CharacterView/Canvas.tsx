'use client';

import { useEffect, useRef } from 'react';

import { CHARACTERS } from './motion/characters';

import type { AnimName } from './motion/types';

const DEFAULT_VIEW_BOX = '-80 -100 160 220';

function getCharacterIndex(totalPR: number): number {
  if (totalPR < 100) return 0;
  if (totalPR < 200) return 1;
  if (totalPR < 300) return 2;
  if (totalPR < 400) return 3;
  if (totalPR < 500) return 4;
  return 5;
}

type CanvasProps = {
  totalPR: number;
};

export default function Canvas({ totalPR }: CanvasProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const animRef = useRef<number>(0);
  const tRef = useRef(0);
  const animNameRef = useRef<AnimName>('idle');

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;

    tRef.current = 0;
    while (svg.firstChild) svg.removeChild(svg.firstChild);

    const stageIndex = getCharacterIndex(totalPR);
    const character = CHARACTERS[stageIndex];
    const { render, anims, customViewBox, applyAnimation } = character;

    if (!customViewBox) svg.setAttribute('viewBox', DEFAULT_VIEW_BOX);

    animNameRef.current = anims[Math.floor(Math.random() * anims.length)];
    render(svg);
    const applyCharacterAnim = applyAnimation;

    const motionPreference = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    );
    let last = performance.now();
    let running = false;
    const tick = (now: number) => {
      if (document.hidden || motionPreference.matches) {
        running = false;
        return;
      }
      tRef.current += (now - last) / 1000;
      last = now;
      applyCharacterAnim(svg, animNameRef.current, tRef.current);
      animRef.current = requestAnimationFrame(tick);
    };

    const stop = () => {
      if (!running) return;
      running = false;
      cancelAnimationFrame(animRef.current);
    };
    const start = () => {
      if (running || document.hidden || motionPreference.matches) return;
      running = true;
      last = performance.now();
      animRef.current = requestAnimationFrame(tick);
    };
    const syncAnimation = () => {
      if (document.hidden || motionPreference.matches) {
        stop();
        if (motionPreference.matches) {
          applyCharacterAnim(svg, animNameRef.current, 0);
        }
      } else {
        start();
      }
    };

    document.addEventListener('visibilitychange', syncAnimation);
    motionPreference.addEventListener('change', syncAnimation);
    syncAnimation();

    return () => {
      stop();
      document.removeEventListener('visibilitychange', syncAnimation);
      motionPreference.removeEventListener('change', syncAnimation);
    };
  }, [totalPR]);

  return (
    <svg
      ref={svgRef}
      viewBox={DEFAULT_VIEW_BOX}
      style={{ width: '100%', height: '100%' }}
    />
  );
}
