import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type { Mesh, Vector3Tuple } from 'three';
import { Quaternion, Vector3 } from 'three';
import { theme } from '../../../lib/theme';

interface CovalentBondProps {
  from: Vector3Tuple;
  to: Vector3Tuple;
  progress: number;
  color?: string;
}

export function CovalentBond({
  from,
  to,
  progress,
  color = theme.bond,
}: CovalentBondProps) {
  const meshRef = useRef<Mesh>(null);

  const { position, rotation, length } = useMemo(() => {
    const start = new Vector3(...from);
    const end = new Vector3(...to);
    const dir = end.clone().sub(start);
    const len = dir.length();
    const mid = start.clone().add(end).multiplyScalar(0.5);
    const quat = new Quaternion().setFromUnitVectors(
      new Vector3(0, 1, 0),
      dir.normalize(),
    );
    return {
      position: [mid.x, mid.y, mid.z] as Vector3Tuple,
      rotation: quat,
      length: len,
    };
  }, [from, to]);

  useFrame(() => {
    if (!meshRef.current) return;
    meshRef.current.scale.y = Math.max(0.001, progress) * length;
  });

  return (
    <mesh ref={meshRef} position={position} quaternion={rotation}>
      <cylinderGeometry args={[0.05, 0.05, 1, 10]} />
      <meshStandardMaterial
        color={color}
        metalness={0.1}
        roughness={0.7}
        transparent
        opacity={0.5 + progress * 0.5}
      />
    </mesh>
  );
}
