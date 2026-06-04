import { GRID_SIZE, type GridPosition } from '../types/game';

export const CELL_SIZE = 1;
export const WALL_HEIGHT = 1.15;
export const FLOOR_Y = 0.02;
export const ATOM_FLOAT_Y = 0.55;

const GRID_OFFSET = (GRID_SIZE - 1) / 2;

export function gridToWorld(
  gridX: number,
  gridY: number,
): [number, number, number] {
  return [
    (gridX - GRID_OFFSET) * CELL_SIZE,
    ATOM_FLOAT_Y,
    (gridY - GRID_OFFSET) * CELL_SIZE,
  ];
}

export function gridToWorldFloor(
  gridX: number,
  gridY: number,
): [number, number, number] {
  const [x, , z] = gridToWorld(gridX, gridY);
  return [x, FLOOR_Y, z];
}

export function lerpGridPath(
  path: GridPosition[],
  progress: number,
): [number, number, number] {
  if (path.length === 0) return [0, ATOM_FLOAT_Y, 0];
  if (path.length === 1) {
    return gridToWorld(path[0].x, path[0].y);
  }

  const segments = path.length - 1;
  const scaled = Math.min(Math.max(progress, 0), 1) * segments;
  const segmentIndex = Math.min(Math.floor(scaled), segments - 1);
  const segmentT = scaled - segmentIndex;
  const from = path[segmentIndex];
  const to = path[segmentIndex + 1];
  const [fx, , fz] = gridToWorld(from.x, from.y);
  const [tx, , tz] = gridToWorld(to.x, to.y);
  const eased = 1 - (1 - segmentT) ** 3;

  return [
    fx + (tx - fx) * eased,
    ATOM_FLOAT_Y,
    fz + (tz - fz) * eased,
  ];
}

export function slideDurationSeconds(pathLength: number): number {
  return 0.1 + pathLength * 0.052;
}
