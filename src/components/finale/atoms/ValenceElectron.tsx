import type { Vector3Tuple } from 'three';
import { theme } from '../../../lib/theme';

interface ValenceElectronProps {
  position: Vector3Tuple;
  opacity?: number;
  color?: string;
}

export function ValenceElectron({
  position,
  opacity = 1,
  color = theme.electron,
}: ValenceElectronProps) {
  return (
    <mesh position={position}>
      <sphereGeometry args={[0.07, 12, 12]} />
      <meshStandardMaterial
        color={color}
        transparent
        opacity={opacity}
        metalness={0}
        roughness={1}
      />
    </mesh>
  );
}
