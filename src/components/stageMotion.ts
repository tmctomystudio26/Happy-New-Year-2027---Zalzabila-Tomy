/**
 * Compositor-only (opacity + transform) transition presets tuned for zero screen flicker.
 * Avoids animating CSS `filter: blur()` on backdrop-filtered cards, which causes Chromium flashes.
 */
export const SILK_EASE = [0.22, 1, 0.36, 1] as const;

export const STAGE_EXIT_MS = 460;
export const STAGE_GAP_MS = 420;
export const STAGE_ENTER_MS = 620;

export const STAGE_CARD_MOTION = {
  initial: { opacity: 0, y: 12, scale: 0.988 },
  animate: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: STAGE_ENTER_MS / 1000, ease: SILK_EASE },
  },
  exit: {
    opacity: 0,
    y: -8,
    scale: 0.99,
    pointerEvents: 'none' as const,
    transition: { duration: STAGE_EXIT_MS / 1000, ease: SILK_EASE },
  },
};

export const BUTTON_SPRING = {
  whileHover: { scale: 1.02, y: -0.5 },
  whileTap: { scale: 0.975, y: 0 },
  transition: { type: 'spring' as const, stiffness: 260, damping: 28, mass: 0.9 },
};
