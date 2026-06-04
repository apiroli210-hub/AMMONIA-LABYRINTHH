import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type { Group } from 'three';
import { gridToWorld } from '../../lib/gridToWorld';
import type { GridPosition } from '../../types/game';
import { LabeledAtomSphere } from './LabeledAtomSphere';

interface NitrogenCoreProps {
  position: GridPosition;
}

export function NitrogenCore({ position }: NitrogenCoreProps) {
  const groupRef = useRef<Group>(null);
  const [x, y, z] = gridToWorld(position.x, position.y);

  useFrame((state) => {
    if (!groupRef.current) return;
    groupRef.current.rotation.y = state.clock.elapsedTime * 0.2;
  });

  return (
    <group ref={groupRef} position={[x, y, z]}>
      <LabeledAtomSphere element="N" />
    </group>
  );
}
