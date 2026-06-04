export const GRID_SIZE = 15;

export const TILE = {
  WALL: 0,
  PATH: 1,
  NITROGEN: 2,
  HYDROGEN: 3,
} as const;

export type TileValue = (typeof TILE)[keyof typeof TILE];
export type Grid = TileValue[][];
export type Phase = 1 | 2 | 3;

export interface GridPosition {
  x: number;
  y: number;
}

export interface HydrogenState {
  id: number;
  position: GridPosition;
  isDocked: boolean;
}

export type Direction = 'up' | 'down' | 'left' | 'right';

export const DIRECTION_DELTA: Record<Direction, GridPosition> = {
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
};
