'use client';

import { useState, useEffect } from 'react';
import { HERO_ROLES } from '@/data/portfolio';

const SCRAMBLE_CHARS = '!<>-_\\/[]{}—=+*^?#________';

export default function ScrambleText() {
  const [text, setText] = useState<string>(HERO_ROLES[0]);

  useEffect(() => {
    let isActive = true;
    let roleIndex = 0;
    let intervalId: ReturnType<typeof setInterval> | null = null;
    let timeoutId: ReturnType<typeof setTimeout> | null = null;

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;

    const clearTimers = () => {
      if (intervalId !== null) {
        clearInterval(intervalId);
        intervalId = null;
      }
      if (timeoutId !== null) {
        clearTimeout(timeoutId);
        timeoutId = null;
      }
    };

    const scheduleNext = () => {
      if (!isActive) return;
      timeoutId = setTimeout(runTransition, 3000);
    };

    const runTransition = () => {
      if (!isActive) return;
      const nextIndex = (roleIndex + 1) % HERO_ROLES.length;
      const nextRole = HERO_ROLES[nextIndex];

      if (prefersReducedMotion) {
        roleIndex = nextIndex;
        setText(nextRole);
        scheduleNext();
        return;
      }

      let frame = 0;
      const maxFrames = 18;

      if (intervalId !== null) {
        clearInterval(intervalId);
      }

      intervalId = setInterval(() => {
        if (!isActive) {
          clearTimers();
          return;
        }

        let output = '';
        for (let i = 0; i < nextRole.length; i++) {
          if (frame >= maxFrames || i < Math.floor((frame / maxFrames) * nextRole.length)) {
            output += nextRole[i];
          } else {
            output +=
              SCRAMBLE_CHARS[Math.floor(Math.random() * SCRAMBLE_CHARS.length)];
          }
        }

        setText(output);

        if (frame >= maxFrames) {
          if (intervalId !== null) {
            clearInterval(intervalId);
            intervalId = null;
          }
          roleIndex = nextIndex;
          scheduleNext();
        }
        frame += 1;
      }, 45);
    };

    scheduleNext();

    return () => {
      isActive = false;
      clearTimers();
    };
  }, []);

  return (
    <span
      aria-live="polite"
      className="font-mono text-brand-cyan tracking-widest relative inline-block min-w-[260px]"
    >
      {text}
      <span aria-hidden="true" className="animate-pulse ml-1">
        _
      </span>
    </span>
  );
}
