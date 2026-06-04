import { useMemo } from 'react';
import { Instances, Instance } from '@react-three/drei';
import { TILE, type Grid } from '../../types/game';
import { gridToWorldFloor } from '../../lib/gridToWorld';
import { theme } from '../../lib/theme';

interface MazeFloorProps {
  grid: Grid;
}

export function MazeFloor({ grid }: MazeFloorProps) {
  const pathCells = useMemo(() => {
    const cells: [number, number, number][] = [];
    for (let y = 0; y < grid.length; y += 1) {
      for (let x = 0; x < grid[y].length; x += 1) {
        const cell = grid[y][x];
        if (cell === TILE.PATH || cell === TILE.NITROGEN) {
          cells.push(gridToWorldFloor(x, y));
        }
      }
    }
    return cells;
  }, [grid]);

  return (
    <>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]} receiveShadow>
        <planeGeometry args={[24, 24]} />
        <meshStandardMaterial color={theme.floorBase} roughness={0.9} />
      </mesh>
      <Instances limit={pathCells.length}>
        <boxGeometry args={[0.96, 0.04, 0.96]} />
        <meshStandardMaterial color={theme.floor} roughness={0.75} metalness={0.05} />
        {pathCells.map(([x, y, z], index) => (
          <Instance key={`floor-${index}`} position={[x, y, z]} />
        ))}
      </Instances>
    </>
  );
}
