import type { Vector3Tuple } from 'three';
import { LabeledAtomSphere } from '../../three/LabeledAtomSphere';

interface AtomNucleusProps {
  position: Vector3Tuple;
  element: 'N' | 'H';
}

export function AtomNucleus({ position, element }: AtomNucleusProps) {
  return (
    <group position={position}>
      <LabeledAtomSphere element={element} />
    </group>
  );
}
