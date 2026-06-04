import { Environment } from '@react-three/drei';
import { theme } from '../../lib/theme';

export function FinaleEffects() {
  return (
    <>
      <color attach="background" args={[theme.bgCanvas]} />
      <fog attach="fog" args={[theme.bgCanvas, 10, 24]} />
      <ambientLight intensity={0.85} />
      <directionalLight position={[4, 10, 6]} intensity={1} castShadow />
      <directionalLight position={[-5, 6, -4]} intensity={0.35} color={theme.wall} />
      <Environment preset="studio" />
    </>
  );
}
