/**
 * Official Ammonia Labyrinth palette
 */
export const palette = {
  background: '#F8FAFC',
  wall: '#7393B3',
  nitrogen: '#FFFFED',
  hydrogen: '#0284C7',
  text: '#0F172A',
} as const;

/** Derived tokens (3D + UI helpers) */
export const theme = {
  ...palette,
  /** 3D canvas / scene background */
  bgCanvas: palette.background,
  /** Path tiles — subtle contrast on background */
  floor: '#EEF2F6',
  floorBase: palette.background,
  nitrogenLetter: palette.text,
  hydrogenLetter: '#FFFFFF',
  /** Waiting hydrogen — wall tone */
  hydrogenIdle: palette.wall,
  hydrogenDocked: palette.hydrogen,
  textMuted: '#475569',
  bond: palette.wall,
  electron: palette.hydrogen,
  electronPair: palette.hydrogen,
  lonePair: palette.wall,
  border: '#CBD5E1',
  accent: palette.hydrogen,
} as const;

export type Palette = typeof palette;
