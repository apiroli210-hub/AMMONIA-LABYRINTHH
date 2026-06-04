import { useEffect, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type { Group } from 'three';
import {
  gridToWorld,
  lerpGridPath,
  slideDurationSeconds,
} from '../../lib/gridToWorld';
import type { GridPosition } from '../../types/game';
import { LabeledAtomSphere } from './LabeledAtomSphere';

interface HydrogenAtomProps {
  gridPosition: GridPosition;
  hydrogenId: number;
  isActive: boolean;
  isDocked: boolean;
  slidePath: GridPosition[] | null;
  onSlideComplete?: () => void;
}

export function HydrogenAtom({
  gridPosition,
  isActive,
  isDocked,
  slidePath,
  onSlideComplete,
}: HydrogenAtomProps) {
  const groupRef = useRef<Group>(null);
  const progressRef = useRef(0);
  const durationRef = useRef(0.4);
  const animatingRef = useRef(false);
  const completedRef = useRef(false);

  useEffect(() => {
    if (!slidePath || slidePath.length < 2) {
      animatingRef.current = false;
      progressRef.current = 0;
      completedRef.current = false;
      return;
    }
    progressRef.current = 0;
    completedRef.current = false;
    animatingRef.current = true;
    durationRef.current = slideDurationSeconds(slidePath.length);
  }, [slidePath]);

  useFrame((state, delta) => {
    const group = groupRef.current;
    if (!group) return;

    if (animatingRef.current && slidePath && slidePath.length >= 2) {
      progressRef.current += delta / durationRef.current;
      const t = Math.min(progressRef.current, 1);
      const [px, py, pz] = lerpGridPath(slidePath, t);
      group.position.set(px, py, pz);

      const stretch = 1 + Math.sin(t * Math.PI) * 0.12;
      const squash = 1 - Math.sin(t * Math.PI) * 0.06;
      group.scale.set(stretch, squash, stretch);

      if (t >= 1 && !completedRef.current) {
        completedRef.current = true;
        animatingRef.current = false;
        group.scale.set(1, 1, 1);
        onSlideComplete?.();
      }
      return;
    }

    const [x, y, z] = gridToWorld(gridPosition.x, gridPosition.y);
    group.position.set(x, y, z);

    if (isActive && !isDocked) {
      const bob = Math.sin(state.clock.elapsedTime * 3) * 0.03;
      group.position.y = y + bob;
    }
    group.scale.set(1, 1, 1);
  });

  const variant = isDocked ? 'docked' : isActive ? 'active' : 'idle';

  return (
    <group ref={groupRef}>
      <LabeledAtomSphere element="H" variant={variant} />
    </group>
  );
}
