import { useEffect, useState } from 'react';
import { APP_NAME, APP_SUBTITLE, STUDIO_NAME } from '../constants/brand';
import { playSplashChime } from '../utils/sound';

interface SplashScreenProps {
  soundEnabled: boolean;
  onComplete: () => void;
}

export function SplashScreen({ soundEnabled, onComplete }: SplashScreenProps) {
  const [beat, setBeat] = useState<1 | 2>(1);

  useEffect(() => {
    if (soundEnabled) {
      playSplashChime();
    }

    const beatTimer = window.setTimeout(() => {
      setBeat(2);
    }, 1100);

    const endTimer = window.setTimeout(() => {
      onComplete();
    }, 2400);

    return () => {
      window.clearTimeout(beatTimer);
      window.clearTimeout(endTimer);
    };
  }, [soundEnabled, onComplete]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ' || e.key === 'Escape') {
        e.preventDefault();
        onComplete();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onComplete]);

  return (
    <div
      role="button"
      tabIndex={0}
      aria-label="Skip intro and go to Main Menu"
      onClick={onComplete}
      className="fixed inset-0 z-50 flex h-[100dvh] w-full cursor-pointer flex-col items-center justify-center overflow-hidden bg-[#070a10] text-[#f1f5f9] select-none outline-none"
      style={{
        backgroundImage:
          'linear-gradient(165deg, #0c1019 0%, #070a10 52%, #04060a 100%)',
      }}
    >
      {/* Subtle rim glow accents */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-[18%] top-[16%] h-[60vh] w-[50vw] rounded-full"
        style={{
          background:
            'radial-gradient(circle at center, rgba(34, 211, 238, 0.13) 0%, transparent 70%)',
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-[18%] bottom-[12%] h-[60vh] w-[50vw] rounded-full"
        style={{
          background:
            'radial-gradient(circle at center, rgba(251, 146, 60, 0.11) 0%, transparent 70%)',
        }}
      />

      {/* Ultra-fine grain layer matching studio stage */}
      <svg aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.035]">
        <filter id="cz-splash-grain">
          <feTurbulence type="fractalNoise" baseFrequency="0.82" numOctaves="3" stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter="url(#cz-splash-grain)" />
      </svg>

      {beat === 1 ? (
        <div key="beat-1" className="relative flex flex-col items-center gap-5 px-6 text-center">
          {/* Soft spotlight reveal behind studio emblem and title */}
          <div
            aria-hidden="true"
            className="spotlight-reveal pointer-events-none absolute left-1/2 top-1/2 h-64 w-[420px] max-w-[92vw] rounded-full"
            style={{
              background:
                'radial-gradient(ellipse at center, rgba(226, 236, 248, 0.14) 0%, rgba(34, 211, 238, 0.06) 38%, transparent 72%)',
            }}
          />

          {/* Geometric studio emblem */}
          <svg
            viewBox="0 0 80 80"
            fill="none"
            aria-hidden="true"
            className="splash-emblem relative h-16 w-16 sm:h-20 sm:w-20"
          >
            <rect
              x="12"
              y="12"
              width="56"
              height="56"
              rx="14"
              transform="rotate(45 40 40)"
              stroke="#22d3ee"
              strokeWidth="2.5"
              strokeOpacity="0.85"
            />
            <polygon
              points="40,22 56,40 40,58 24,40"
              fill="rgba(34, 211, 238, 0.12)"
              stroke="#fb923c"
              strokeWidth="2.5"
            />
            <circle cx="40" cy="40" r="4.5" fill="#f1f5f9" />
          </svg>

          <p className="splash-fade-up relative font-display text-sm font-semibold tracking-[0.28em] text-[#e2e8f0] sm:text-base">
            {STUDIO_NAME} PRESENTS
          </p>
        </div>
      ) : (
        <div key="beat-2" className="relative flex flex-col items-center gap-4 px-6 text-center">
          {/* Soft stage glow behind emblem lock-in */}
          <div
            aria-hidden="true"
            className="spotlight-reveal pointer-events-none absolute left-1/2 top-1/2 h-72 w-72 rounded-full"
            style={{
              background:
                'radial-gradient(circle at center, rgba(34, 211, 238, 0.14) 0%, rgba(251, 146, 60, 0.07) 44%, transparent 74%)',
            }}
          />

          {/* Animated interlocking X and O draw-in logo with specular sweep overlay */}
          <div className="relative h-24 w-24 overflow-hidden rounded-[26px] shadow-[0_24px_60px_-14px_rgba(0,0,0,0.85)] sm:h-28 sm:w-28 sm:rounded-[30px]">
            <svg
              viewBox="0 0 120 120"
              fill="none"
              aria-hidden="true"
              className="h-full w-full"
            >
              <rect
                x="4"
                y="4"
                width="112"
                height="112"
                rx="28"
                fill="#0f1522"
                stroke="rgba(255,255,255,0.14)"
                strokeWidth="2.5"
              />
              <circle
                cx="60"
                cy="60"
                r="30"
                stroke="#fb923c"
                strokeWidth="10"
                strokeLinecap="round"
                pathLength={100}
                transform="rotate(-90 60 60)"
                className="splash-logo-draw"
              />
              <line
                x1="34"
                y1="34"
                x2="86"
                y2="86"
                stroke="#0f1522"
                strokeWidth="18"
                strokeLinecap="round"
              />
              <line
                x1="34"
                y1="34"
                x2="86"
                y2="86"
                stroke="#22d3ee"
                strokeWidth="10"
                strokeLinecap="round"
                pathLength={100}
                className="splash-logo-draw-delay"
              />
              <path
                d="M 81.2 81.2 A 30 30 0 0 1 38.8 81.2"
                stroke="#0f1522"
                strokeWidth="16"
                strokeLinecap="round"
              />
              <path
                d="M 81.2 81.2 A 30 30 0 0 1 38.8 81.2"
                stroke="#fb923c"
                strokeWidth="10"
                strokeLinecap="round"
                pathLength={100}
                className="splash-logo-draw-delay"
              />
              <line
                x1="86"
                y1="34"
                x2="34"
                y2="86"
                stroke="#0f1522"
                strokeWidth="18"
                strokeLinecap="round"
              />
              <line
                x1="86"
                y1="34"
                x2="34"
                y2="86"
                stroke="#22d3ee"
                strokeWidth="10"
                strokeLinecap="round"
                pathLength={100}
                className="splash-logo-draw-delay-2"
              />
            </svg>

            {/* Clean specular sweep passing across the emblem as it locks in */}
            <div
              aria-hidden="true"
              className="specular-sweep pointer-events-none absolute inset-y-0 left-0 w-10"
              style={{
                background:
                  'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.48) 50%, transparent 100%)',
              }}
            />
          </div>

          <div className="splash-fade-up relative flex flex-col items-center gap-1">
            <h1 className="font-display text-4xl font-extrabold tracking-tight text-white sm:text-5xl">
              {APP_NAME}
            </h1>
            <p className="text-sm font-medium tracking-[0.22em] text-[#a6b4c8]">
              {APP_SUBTITLE}
            </p>
          </div>
        </div>
      )}

      {/* Subtle intro timeline bar */}
      <div className="pointer-events-none absolute bottom-0 left-0 right-0 h-0.5 bg-white/10">
        <div
          className="splash-progress h-full w-full"
          style={{
            backgroundImage: 'linear-gradient(90deg, #22d3ee, #fb923c)',
          }}
        />
      </div>

      {/* Subtle Skip button in bottom-right corner */}
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onComplete();
        }}
        className="absolute bottom-5 right-5 rounded-lg border border-white/15 bg-white/8 px-3.5 py-1.5 text-xs font-semibold text-[#e2e8f0] backdrop-blur-[12px] transition-colors hover:border-white/30 hover:bg-white/14 hover:text-white active:scale-[0.97]"
      >
        Skip
      </button>
    </div>
  );
}
