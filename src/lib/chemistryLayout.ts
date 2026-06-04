import type { Vector3Tuple } from 'three';

export const N_SEPARATED: Vector3Tuple = [0, 0.6, 0];
export const H_SEPARATED: Vector3Tuple[] = [
  [2.4, 0.6, 0],
  [-1.35, 0.6, 1.45],
  [-1.35, 0.6, -1.45],
];

export const H_NH3: Vector3Tuple[] = [
  [0.0, -0.35, 0.95],
  [0.82, -0.35, -0.48],
  [-0.82, -0.35, -0.48],
];

export const N_NH3: Vector3Tuple = [0, 0, 0];
export const LONE_PAIR_DIR: Vector3Tuple = [0, 1, 0];

export function lerpTuple(
  a: Vector3Tuple,
  b: Vector3Tuple,
  t: number,
): Vector3Tuple {
  const eased = 1 - (1 - t) ** 3;
  return [
    a[0] + (b[0] - a[0]) * eased,
    a[1] + (b[1] - a[1]) * eased,
    a[2] + (b[2] - a[2]) * eased,
  ];
}

export function midpoint(
  a: Vector3Tuple,
  b: Vector3Tuple,
): Vector3Tuple {
  return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];
}

/** Valence electron offsets for N (5 e⁻) before bonding — Lewis picture */
export function nitrogenValenceOffsets(): Vector3Tuple[] {
  const r = 0.55;
  return [
    [0, r * 0.9, 0.25],
    [0, r * 0.9, -0.25],
    [r * 0.95, -0.1, 0],
    [-r * 0.48, -0.1, r * 0.83],
    [-r * 0.48, -0.1, -r * 0.83],
  ];
}

/** Single valence electron offset from H nucleus toward N */
export function hydrogenValenceOffset(
  hPos: Vector3Tuple,
  nPos: Vector3Tuple,
): Vector3Tuple {
  const dx = nPos[0] - hPos[0];
  const dy = nPos[1] - hPos[1];
  const dz = nPos[2] - hPos[2];
  const len = Math.hypot(dx, dy, dz) || 1;
  const d = 0.38;
  return [
    hPos[0] + (dx / len) * d,
    hPos[1] + (dy / len) * d,
    hPos[2] + (dz / len) * d,
  ];
}

/** Shared pair position along N–H bond */
export function bondElectronPair(
  nPos: Vector3Tuple,
  hPos: Vector3Tuple,
  along = 0.42,
): [Vector3Tuple, Vector3Tuple] {
  const mid = midpoint(nPos, hPos);
  const perp: Vector3Tuple = [0.12, 0, 0.08];
  return [
    [mid[0] - perp[0], mid[1] + along * 0.08, mid[2] - perp[2]],
    [mid[0] + perp[0], mid[1] - along * 0.08, mid[2] + perp[2]],
  ];
}
