import { ThemeMode } from '../types/game';

interface AmbientBackdropProps {
  theme: ThemeMode;
}

/**
 * Full-viewport multi-layer atmospheric stage tailored to each theme.
 * Pure CSS + inline SVG feTurbulence (zero external image assets).
 */
export function AmbientBackdrop({ theme }: AmbientBackdropProps) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden select-none"
    >
      {/* 1. MIDNIGHT SLATE — Brushed charcoal, overhead studio spotlight, cyan/amber rim lights, SVG grain */}
      {theme === 'midnight' && (
        <>
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(160deg, #131924 0%, #0d1118 46%, #090c12 100%)',
            }}
          />
          {/* Overhead studio spotlight */}
          <div
            className="ambient-drift-a absolute -top-[22%] left-1/2 h-[72vh] w-[96vw] -translate-x-1/2 rounded-full"
            style={{
              background:
                'radial-gradient(ellipse at center, rgba(203, 219, 240, 0.11) 0%, rgba(120, 150, 190, 0.04) 44%, transparent 72%)',
            }}
          />
          {/* Cool cyan rim light (left) */}
          <div
            className="ambient-drift-b absolute -left-[16%] top-[18%] h-[68vh] w-[54vw] rounded-full"
            style={{
              background:
                'radial-gradient(circle at center, rgba(34, 211, 238, 0.13) 0%, rgba(34, 211, 238, 0.04) 42%, transparent 72%)',
            }}
          />
          {/* Warm coral-amber rim light (right) */}
          <div
            className="ambient-drift-c absolute -right-[16%] bottom-[6%] h-[68vh] w-[54vw] rounded-full"
            style={{
              background:
                'radial-gradient(circle at center, rgba(251, 146, 60, 0.12) 0%, rgba(251, 146, 60, 0.035) 42%, transparent 72%)',
            }}
          />
          {/* Subtle brushed horizontal micro-texture */}
          <div
            className="absolute inset-0 opacity-[0.03]"
            style={{
              backgroundImage:
                'repeating-linear-gradient(180deg, rgba(255,255,255,0.45) 0px, rgba(255,255,255,0.45) 1px, transparent 1px, transparent 4px)',
            }}
          />
          {/* Soft radial vignette */}
          <div
            className="absolute inset-0"
            style={{
              background:
                'radial-gradient(ellipse at 50% 48%, transparent 45%, rgba(4, 6, 10, 0.58) 100%)',
            }}
          />
          {/* Ultra-fine SVG feTurbulence surface grain (opacity: 0.035) */}
          <svg className="absolute inset-0 h-full w-full opacity-[0.035]">
            <filter id="cz-midnight-grain">
              <feTurbulence
                type="fractalNoise"
                baseFrequency="0.82"
                numOctaves="3"
                stitchTiles="stitch"
              />
              <feColorMatrix type="saturate" values="0" />
            </filter>
            <rect width="100%" height="100%" filter="url(#cz-midnight-grain)" />
          </svg>
        </>
      )}

      {/* 2. PAPER STUDIO — Tactile cotton paper, diagonal daylight wash, fiber noise, warm edge shading */}
      {theme === 'paper' && (
        <>
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(145deg, #f8f5ef 0%, #f1ece2 54%, #e9e1d4 100%)',
            }}
          />
          {/* Soft diagonal daylight window wash from top-left */}
          <div
            className="ambient-drift-a absolute -left-[15%] -top-[18%] h-[86vh] w-[90vw] rotate-[-14deg]"
            style={{
              background:
                'radial-gradient(ellipse at 32% 28%, rgba(255, 253, 248, 0.85) 0%, rgba(255, 251, 242, 0.42) 38%, transparent 72%)',
            }}
          />
          {/* Gentle diagonal sunlight shafts */}
          <div
            className="absolute inset-0 opacity-[0.35]"
            style={{
              backgroundImage:
                'linear-gradient(125deg, rgba(255,255,255,0.6) 0%, rgba(255,255,255,0.08) 28%, transparent 45%, rgba(255,255,255,0.22) 56%, transparent 70%)',
            }}
          />
          {/* Soft warm ambient accent bounce bottom-right */}
          <div
            className="ambient-drift-c absolute -bottom-[14%] -right-[10%] h-[56vh] w-[56vw] rounded-full"
            style={{
              background:
                'radial-gradient(circle at center, rgba(220, 184, 140, 0.22) 0%, rgba(210, 175, 134, 0.08) 44%, transparent 74%)',
            }}
          />
          {/* Cool ink-tinted top-right counterbalance */}
          <div
            className="ambient-drift-b absolute -right-[8%] -top-[12%] h-[48vh] w-[48vw] rounded-full"
            style={{
              background:
                'radial-gradient(circle at center, rgba(30, 64, 175, 0.055) 0%, transparent 66%)',
            }}
          />
          {/* Gentle warm edge shading */}
          <div
            className="absolute inset-0"
            style={{
              background:
                'radial-gradient(ellipse at 48% 42%, transparent 52%, rgba(168, 148, 120, 0.22) 100%)',
            }}
          />
          {/* Tactile cotton fiber SVG noise */}
          <svg className="absolute inset-0 h-full w-full opacity-[0.045]">
            <filter id="cz-paper-fiber">
              <feTurbulence
                type="fractalNoise"
                baseFrequency="0.65"
                numOctaves="4"
                stitchTiles="stitch"
              />
              <feColorMatrix type="saturate" values="0.18" />
            </filter>
            <rect width="100%" height="100%" filter="url(#cz-paper-fiber)" />
          </svg>
        </>
      )}

      {/* 3. ARCADE NEON — Smoked-glass cabinet, perspective grid fading to horizon fog, cyan/magenta bounce, scanlines */}
      {theme === 'neon' && (
        <>
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, #05060c 0%, #080b16 48%, #0d0919 100%)',
            }}
          />
          {/* Soft diffused cyan bounce light */}
          <div
            className="ambient-drift-b absolute -left-[12%] top-[6%] h-[68vh] w-[60vw] rounded-full"
            style={{
              background:
                'radial-gradient(circle at center, rgba(0, 229, 255, 0.14) 0%, rgba(0, 229, 255, 0.045) 42%, transparent 72%)',
            }}
          />
          {/* Soft diffused magenta bounce light */}
          <div
            className="ambient-drift-c absolute -right-[12%] bottom-[8%] h-[70vh] w-[62vw] rounded-full"
            style={{
              background:
                'radial-gradient(circle at center, rgba(255, 45, 149, 0.14) 0%, rgba(255, 45, 149, 0.04) 44%, transparent 72%)',
            }}
          />
          {/* Perspective horizon fog band */}
          <div
            className="ambient-drift-a absolute left-0 right-0 top-[44%] h-[22vh]"
            style={{
              background:
                'radial-gradient(ellipse 80% 100% at 50% 50%, rgba(0, 229, 255, 0.11) 0%, rgba(255, 45, 149, 0.07) 42%, transparent 78%)',
            }}
          />
          {/* Deep perspective floor grid fading cleanly into horizon fog */}
          <div
            className="absolute inset-x-0 bottom-0 h-[56vh] overflow-hidden"
            style={{
              perspective: '420px',
              maskImage: 'linear-gradient(to bottom, transparent 0%, rgba(0,0,0,0.65) 45%, rgba(0,0,0,1) 100%)',
              WebkitMaskImage:
                'linear-gradient(to bottom, transparent 0%, rgba(0,0,0,0.65) 45%, rgba(0,0,0,1) 100%)',
            }}
          >
            <div
              className="absolute -inset-x-[35%] bottom-0 h-[140%] origin-bottom"
              style={{
                transform: 'rotateX(68deg)',
                backgroundImage:
                  'linear-gradient(to right, rgba(0, 229, 255, 0.22) 1px, transparent 1px), linear-gradient(to bottom, rgba(255, 45, 149, 0.22) 1px, transparent 1px)',
                backgroundSize: '56px 56px',
              }}
            />
          </div>
          {/* Delicate smoked-glass scanline texture (opacity: 0.04) */}
          <div
            className="absolute inset-0 opacity-[0.04]"
            style={{
              backgroundImage:
                'repeating-linear-gradient(0deg, rgba(255, 255, 255, 0.9) 0px, rgba(255, 255, 255, 0.9) 1px, transparent 1px, transparent 3px)',
            }}
          />
          {/* Cabinet edge vignette */}
          <div
            className="absolute inset-0"
            style={{
              background:
                'radial-gradient(ellipse at 50% 45%, transparent 40%, rgba(2, 3, 8, 0.72) 100%)',
            }}
          />
        </>
      )}
    </div>
  );
}
