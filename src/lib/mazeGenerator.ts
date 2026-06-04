import {
  DIRECTION_DELTA,
  GRID_SIZE,
  TILE,
  type Direction,
  type Grid,
  type GridPosition,
  type Phase,
} from '../types/game';
import { slideHydrogen } from './movement';

const MAX_GENERATION_ATTEMPTS = 80;
const MAX_GENERATION_MS = 4000;
const MAX_BFS_STATES = 60000;

const PHASE_WALL_EXTRA: Record<Phase, number> = {
  1: 0.08,
  2: 0.18,
  3: 0.28,
};

const HYDROGEN_CORNER_STARTS: GridPosition[] = [
  { x: 1, y: 1 },
  { x: GRID_SIZE - 2, y: 1 },
  { x: 1, y: GRID_SIZE - 2 },
];

const CENTER: GridPosition = {
  x: Math.floor(GRID_SIZE / 2),
  y: Math.floor(GRID_SIZE / 2),
};

function createWallGrid(): Grid {
  return Array.from({ length: GRID_SIZE }, () =>
    Array.from({ length: GRID_SIZE }, () => TILE.WALL as number),
  ) as Grid;
}

function setPath(grid: Grid, position: GridPosition): void {
  if (
    position.x >= 0 &&
    position.x < GRID_SIZE &&
    position.y >= 0 &&
    position.y < GRID_SIZE
  ) {
    grid[position.y][position.x] = TILE.PATH;
  }
}

function carveLine(grid: Grid, from: GridPosition, to: GridPosition): void {
  let x = from.x;
  let y = from.y;
  setPath(grid, { x, y });
  while (x !== to.x || y !== to.y) {
    if (x !== to.x) {
      x += x < to.x ? 1 : -1;
    } else if (y !== to.y) {
      y += y < to.y ? 1 : -1;
    }
    setPath(grid, { x, y });
  }
}

function carveWanderingPath(
  grid: Grid,
  start: GridPosition,
  target: GridPosition,
  rng: () => number,
): void {
  let current = { ...start };
  setPath(grid, current);
  const visited = new Set<string>();
  visited.add(`${current.x},${current.y}`);

  let safety = GRID_SIZE * GRID_SIZE * 4;
  while ((current.x !== target.x || current.y !== target.y) && safety > 0) {
    safety -= 1;
    const options: GridPosition[] = [];
    const dirs: Direction[] = ['up', 'down', 'left', 'right'];
    for (const dir of dirs) {
      const delta = DIRECTION_DELTA[dir];
      const next = { x: current.x + delta.x, y: current.y + delta.y };
      if (
        next.x > 0 &&
        next.x < GRID_SIZE - 1 &&
        next.y > 0 &&
        next.y < GRID_SIZE - 1
      ) {
        const dist =
          Math.abs(target.x - next.x) + Math.abs(target.y - next.y);
        const currentDist =
          Math.abs(target.x - current.x) + Math.abs(target.y - current.y);
        if (dist <= currentDist + 2) {
          options.push(next);
        }
      }
    }
    if (options.length === 0) break;
    const next = options[Math.floor(rng() * options.length)];
    current = next;
    setPath(grid, current);
    visited.add(`${current.x},${current.y}`);
  }
  carveLine(grid, current, target);
}

function addPhaseNoise(grid: Grid, phase: Phase, rng: () => number): void {
  const extra = PHASE_WALL_EXTRA[phase];
  for (let y = 1; y < GRID_SIZE - 1; y += 1) {
    for (let x = 1; x < GRID_SIZE - 1; x += 1) {
      if (grid[y][x] !== TILE.PATH) continue;
      if (x === CENTER.x && y === CENTER.y) continue;
      const neighbors = countPathNeighbors(grid, { x, y });
      if (neighbors <= 1 && rng() < extra) continue;
      if (rng() < extra * 0.35) {
        grid[y][x] = TILE.WALL;
      }
    }
  }
}

function countPathNeighbors(grid: Grid, pos: GridPosition): number {
  let count = 0;
  const dirs: Direction[] = ['up', 'down', 'left', 'right'];
  for (const dir of dirs) {
    const delta = DIRECTION_DELTA[dir];
    const nx = pos.x + delta.x;
    const ny = pos.y + delta.y;
    if (nx < 0 || ny < 0 || nx >= GRID_SIZE || ny >= GRID_SIZE) continue;
    if (grid[ny][nx] === TILE.PATH || grid[ny][nx] === TILE.NITROGEN) {
      count += 1;
    }
  }
  return count;
}

function buildCandidateMaze(phase: Phase, seed: number): Grid {
  const rng = mulberry32(seed);
  const grid = createWallGrid();

  grid[CENTER.y][CENTER.x] = TILE.NITROGEN;

  for (const start of HYDROGEN_CORNER_STARTS) {
    carveWanderingPath(grid, start, CENTER, rng);
  }

  for (let i = 0; i < 12 + phase * 8; i += 1) {
    const x = 1 + Math.floor(rng() * (GRID_SIZE - 2));
    const y = 1 + Math.floor(rng() * (GRID_SIZE - 2));
    if (grid[y][x] === TILE.WALL) {
      const neighbors = countPathNeighbors(grid, { x, y });
      if (neighbors >= 1) grid[y][x] = TILE.PATH;
    }
  }

  addPhaseNoise(grid, phase, rng);

  grid[CENTER.y][CENTER.x] = TILE.NITROGEN;

  const hydrogenSlots = [...HYDROGEN_CORNER_STARTS];
  for (const slot of hydrogenSlots) {
    if (grid[slot.y][slot.x] === TILE.WALL) {
      grid[slot.y][slot.x] = TILE.PATH;
    }
  }

  hydrogenSlots.forEach((slot, index) => {
    if (index < 3) {
      grid[slot.y][slot.x] = TILE.HYDROGEN;
    }
  });

  return grid;
}

function mulberry32(seed: number): () => number {
  let t = seed;
  return () => {
    t += 0x6d2b79f5;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

interface SearchState {
  positions: [GridPosition, GridPosition, GridPosition];
  activeIndex: number;
  dockedMask: number;
}

function stateKey(state: SearchState): string {
  const [a, b, c] = state.positions;
  return `${a.x},${a.y}|${b.x},${b.y}|${c.x},${c.y}|${state.activeIndex}|${state.dockedMask}`;
}

function getInitialSearchState(grid: Grid): SearchState | null {
  const starts: GridPosition[] = [];
  for (let y = 0; y < GRID_SIZE; y += 1) {
    for (let x = 0; x < GRID_SIZE; x += 1) {
      if (grid[y][x] === TILE.HYDROGEN) {
        starts.push({ x, y });
      }
    }
  }
  if (starts.length < 3) return null;
  starts.sort((p, q) => p.y - q.y || p.x - q.x);
  return {
    positions: [starts[0], starts[1], starts[2]],
    activeIndex: 0,
    dockedMask: 0,
  };
}

function getLockedForSearch(
  state: SearchState,
  nitrogen: GridPosition,
): GridPosition[] {
  const locked: GridPosition[] = [];
  state.positions.forEach((pos, index) => {
    if (index === state.activeIndex) return;
    const isDocked = (state.dockedMask & (1 << index)) !== 0;
    if (isDocked) {
      if (pos.x !== nitrogen.x || pos.y !== nitrogen.y) {
        locked.push(pos);
      }
      return;
    }
    locked.push(pos);
  });
  return locked;
}

function simulateSlide(
  grid: Grid,
  from: GridPosition,
  direction: Direction,
  locked: GridPosition[],
): GridPosition {
  return slideHydrogen(grid, from, direction, locked);
}

export function validateMaze(grid: Grid): boolean {
  return isSolvable(grid);
}

export function isSolvable(grid: Grid): boolean {
  try {
    const nitrogen = findNitrogen(grid);
    if (!nitrogen) return false;

    const initial = getInitialSearchState(grid);
    if (!initial) return false;

    const queue: SearchState[] = [initial];
    const seen = new Set<string>([stateKey(initial)]);
    let explored = 0;

    while (queue.length > 0 && explored < MAX_BFS_STATES) {
      explored += 1;
      const state = queue.shift()!;

      if (state.dockedMask === 0b111) {
        return true;
      }

      const activeIndex = state.activeIndex;
      if (activeIndex > 2) continue;

      const locked = getLockedForSearch(state, nitrogen);
      const dirs: Direction[] = ['up', 'down', 'left', 'right'];

      for (const direction of dirs) {
        const currentPos = state.positions[activeIndex];
        const nextPos = simulateSlide(grid, currentPos, direction, locked);

        if (nextPos.x === currentPos.x && nextPos.y === currentPos.y) {
          continue;
        }

        const nextPositions = [...state.positions] as [
          GridPosition,
          GridPosition,
          GridPosition,
        ];
        nextPositions[activeIndex] = nextPos;

        let dockedMask = state.dockedMask;
        let nextActive = activeIndex;

        if (nextPos.x === nitrogen.x && nextPos.y === nitrogen.y) {
          dockedMask |= 1 << activeIndex;
          nextActive = activeIndex + 1;
          if (nextActive > 2 && dockedMask !== 0b111) {
            continue;
          }
        }

        const nextState: SearchState = {
          positions: nextPositions,
          activeIndex: nextActive,
          dockedMask,
        };

        const key = stateKey(nextState);
        if (seen.has(key)) continue;
        seen.add(key);
        queue.push(nextState);
      }
    }

    return false;
  } catch {
    return false;
  }
}

function findNitrogen(grid: Grid): GridPosition | null {
  for (let y = 0; y < GRID_SIZE; y += 1) {
    for (let x = 0; x < GRID_SIZE; x += 1) {
      if (grid[y][x] === TILE.NITROGEN) return { x, y };
    }
  }
  return null;
}

export function generateSolvableMaze(
  rows: number,
  cols: number,
  phase: Phase = 1,
): Grid {
  if (rows !== GRID_SIZE || cols !== GRID_SIZE) {
    throw new Error('Ammonia Labyrinth requires a 15x15 grid');
  }

  const startedAt = performance.now();
  let attempt = 0;

  while (attempt < MAX_GENERATION_ATTEMPTS) {
    if (performance.now() - startedAt > MAX_GENERATION_MS) {
      break;
    }

    attempt += 1;
    try {
      const seed = (Date.now() ^ (attempt * 9973)) >>> 0;
      const candidate = buildCandidateMaze(phase, seed);
      if (validateMaze(candidate)) {
        return candidate;
      }
    } catch {
      // continue attempts
    }
  }

  const fallback = buildCandidateMaze(1, 42);
  fallback[CENTER.y][CENTER.x] = TILE.NITROGEN;
  HYDROGEN_CORNER_STARTS.forEach((pos, i) => {
    carveLine(fallback, pos, CENTER);
    if (i < 3) fallback[pos.y][pos.x] = TILE.HYDROGEN;
  });
  return fallback;
}
