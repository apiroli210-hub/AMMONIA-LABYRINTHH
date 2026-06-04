import { useMemo, useRef } from 'react';
import { Instances, Instance } from '@react-three/drei';
import type { InstancedMesh } from 'three';
import { TILE, type Grid } from '../../types/game';
import { gridToWorldFloor, WALL_HEIGHT } from '../../lib/gridToWorld';
import { theme } from '../../lib/theme';

interface MazeWallsProps {
  grid: Grid;
}

export function MazeWalls({ grid }: MazeWallsProps) {
  const ref = useRef<InstancedMesh>(null);

  const wallCells = useMemo(() => {
    const cells: [number, number, number][] = [];
    for (let y = 0; y < grid.length; y += 1) {
      for (let x = 0; x < grid[y].length; x += 1) {
        if (grid[y][x] === TILE.WALL) {
          const [wx, , wz] = gridToWorldFloor(x, y);
          cells.push([wx, WALL_HEIGHT / 2 + 0.02, wz]);
        }
      }
    }
    return cells;
  }, [grid]);

  return (
    <Instances ref={ref} limit={wallCells.length} castShadow receiveShadow>
      <boxGeometry args={[0.94, WALL_HEIGHT, 0.94]} />
      <meshStandardMaterial
        color={theme.wall}
        metalness={0.15}
        roughness={0.75}
      />
      {wallCells.map(([x, y, z], index) => (
        <Instance key={`wall-${index}`} position={[x, y, z]} />
      ))}
    </Instances>
  );
}
