import { Text } from '@react-three/drei';
import { theme } from '../../lib/theme';

export type AtomElement = 'N' | 'H';

interface LabeledAtomSphereProps {
  element: AtomElement;
  variant?: 'default' | 'active' | 'docked' | 'idle';
  radius?: number;
}

const RADII = { N: 0.38, H: 0.24 } as const;

function colorsFor(element: AtomElement, variant: LabeledAtomSphereProps['variant']) {
  if (element === 'N') {
    return { ball: theme.nitrogen, letter: theme.nitrogenLetter };
  }
  if (variant === 'idle') {
    return { ball: theme.hydrogenIdle, letter: '#FFFFFF' };
  }
  return { ball: theme.hydrogen, letter: theme.hydrogenLetter };
}

export function LabeledAtomSphere({
  element,
  variant = 'default',
  radius,
}: LabeledAtomSphereProps) {
  const r = radius ?? RADII[element];
  const { ball, letter } = colorsFor(element, variant);

  return (
    <group>
      <mesh castShadow>
        <sphereGeometry args={[r, 32, 32]} />
        <meshStandardMaterial
          color={ball}
          metalness={0.05}
          roughness={0.55}
        />
      </mesh>
      <Text
        position={[0, 0, r * 1.02]}
        fontSize={r * 1.05}
        color={letter}
        anchorX="center"
        anchorY="middle"
        outlineWidth={element === 'N' ? 0.015 : 0.02}
        outlineColor={element === 'N' ? theme.background : theme.hydrogen}
      >
        {element}
      </Text>
    </group>
  );
}
