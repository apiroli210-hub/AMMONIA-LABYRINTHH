import {
  DIRECTION_DELTA,
  type Direction,
  type Grid,
  type GridPosition,
  type HydrogenState,
  GRID_SIZE,
  TILE,
} from '../types/game';

function isInsideGrid(position: GridPosition): boolean {
  return (
    position.x >= 0 &&
    position.x < GRID_SIZE &&
    position.y >= 0 &&
    position.y < GRID_SIZE
  );
}

function canEnterCell(
  grid: Grid,
  candidate: GridPosition,
  lockedHydrogenPositions: GridPosition[],
): 'wall' | 'block' | 'nitrogen' | 'path' | 'invalid' {
  if (!isInsideGrid(candidate)) return 'invalid';
  const cell = grid[candidate.y][candidate.x];
  if (cell === TILE.WALL) return 'wall';
  if (
    lockedHydrogenPositions.some(
      (locked) => locked.x === candidate.x && locked.y === candidate.y,
    )
  ) {
    return 'block';
  }
  if (cell === TILE.NITROGEN) return 'nitrogen';
  if (cell === TILE.PATH || cell === TILE.HYDROGEN) return 'path';
  return 'invalid';
}

export function getSlidePath(
  grid: Grid,
  playerCurrentPosition: GridPosition,
  direction: Direction,
  lockedHydrogenPositions: GridPosition[],
): GridPosition[] {
  const path: GridPosition[] = [{ ...playerCurrentPosition }];
  const delta = DIRECTION_DELTA[direction];
  let current = { ...playerCurrentPosition };

  try {
    while (true) {
      const candidate: GridPosition = {
        x: current.x + delta.x,
        y: current.y + delta.y,
      };
      const entry = canEnterCell(grid, candidate, lockedHydrogenPositions);
      if (entry === 'wall' || entry === 'block' || entry === 'invalid') {
        break;
      }
      path.push({ ...candidate });
      current = candidate;
      if (entry === 'nitrogen') break;
    }
  } catch {
    return path;
  }

  return path;
}

export function slideHydrogen(
  grid: Grid,
  playerCurrentPosition: GridPosition,
  direction: Direction,
  lockedHydrogenPositions: GridPosition[],
): GridPosition {
  const path = getSlidePath(
    grid,
    playerCurrentPosition,
    direction,
    lockedHydrogenPositions,
  );
  return path[path.length - 1] ?? playerCurrentPosition;
}

export function findNitrogenPosition(grid: Grid): GridPosition | null {
  for (let y = 0; y < grid.length; y += 1) {
    for (let x = 0; x < grid[y].length; x += 1) {
      if (grid[y][x] === TILE.NITROGEN) {
        return { x, y };
      }
    }
  }
  return null;
}

export function extractHydrogenStarts(grid: Grid): GridPosition[] {
  const starts: GridPosition[] = [];
  for (let y = 0; y < grid.length; y += 1) {
    for (let x = 0; x < grid[y].length; x += 1) {
      if (grid[y][x] === TILE.HYDROGEN) {
        starts.push({ x, y });
      }
    }
  }
  starts.sort((a, b) => a.y - b.y || a.x - b.x);
  return starts;
}

export function buildHydrogenStates(
  startPositions: GridPosition[],
): HydrogenState[] {
  return startPositions.map((position, id) => ({
    id,
    position: { ...position },
    isDocked: false,
  }));
}

export function getLockedPositions(
  hydrogens: HydrogenState[],
  activeHydrogenIndex: number,
): GridPosition[] {
  return hydrogens
    .filter(
      (_, index) => index !== activeHydrogenIndex && !hydrogens[index].isDocked,
    )
    .map((hydrogen) => hydrogen.position);
}

export function getActiveHydrogenIndex(hydrogens: HydrogenState[]): number {
  return hydrogens.findIndex((hydrogen) => !hydrogen.isDocked);
}
