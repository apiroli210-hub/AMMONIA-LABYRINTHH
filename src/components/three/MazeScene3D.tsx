import { Suspense, useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import {
  ContactShadows,
  Environment,
  OrbitControls,
  PerspectiveCamera,
} from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import type { Grid, HydrogenState } from '../../types/game';
import { findNitrogenPosition } from '../../lib/movement';
import type { SlideAnimation } from '../../types/animation';
import { theme } from '../../lib/theme';
import { MazeWalls } from './MazeWalls';
import { MazeFloor } from './MazeFloor';
import { NitrogenCore } from './NitrogenCore';
import { HydrogenAtom } from './HydrogenAtom';

interface MazeSceneContentProps {
  grid: Grid;
  hydrogens: HydrogenState[];
  activeHydrogenIndex: number;
  slideAnimation: SlideAnimation | null;
  onSlideComplete: () => void;
}

function CameraRig({ isSliding }: { isSliding: boolean }) {
  const controlsRef = useRef<OrbitControlsImpl>(null);

  useFrame((state) => {
    const controls = controlsRef.current;
    if (!controls) return;
    const targetShake = isSliding ? 0.008 : 0;
    const t = state.clock.elapsedTime;
    controls.target.x = Math.sin(t * 11) * targetShake;
    controls.target.z = Math.cos(t * 9) * targetShake;
    controls.update();
  });

  return (
    <>
      <PerspectiveCamera makeDefault position={[0, 13.5, 11.5]} fov={48} />
      <OrbitControls
        ref={controlsRef}
        enablePan={false}
        minPolarAngle={0.35}
        maxPolarAngle={1.15}
        minDistance={8}
        maxDistance={22}
        enableDamping
        dampingFactor={0.06}
        target={[0, 0, 0]}
      />
    </>
  );
}

function MazeSceneContent({
  grid,
  hydrogens,
  activeHydrogenIndex,
  slideAnimation,
  onSlideComplete,
}: MazeSceneContentProps) {
  const nitrogenPosition = useMemo(
    () => findNitrogenPosition(grid),
    [grid],
  );

  if (!nitrogenPosition) return null;

  return (
    <>
      <color attach="background" args={[theme.bgCanvas]} />
      <fog attach="fog" args={[theme.bgCanvas, 16, 34]} />
      <ambientLight intensity={0.75} />
      <directionalLight
        position={[6, 14, 8]}
        intensity={1}
        castShadow
        shadow-mapSize={[1024, 1024]}
      />
      <directionalLight
        position={[-5, 8, -6]}
        intensity={0.3}
        color={theme.wall}
      />

      <CameraRig isSliding={slideAnimation !== null} />
      <Environment preset="studio" />

      <MazeFloor grid={grid} />
      <MazeWalls grid={grid} />
      <NitrogenCore position={nitrogenPosition} />

      {hydrogens.map((hydrogen) => (
        <HydrogenAtom
          key={hydrogen.id}
          hydrogenId={hydrogen.id}
          gridPosition={hydrogen.position}
          isActive={hydrogen.id === activeHydrogenIndex}
          isDocked={hydrogen.isDocked}
          slidePath={
            slideAnimation?.hydrogenId === hydrogen.id
              ? slideAnimation.path
              : null
          }
          onSlideComplete={
            slideAnimation?.hydrogenId === hydrogen.id
              ? onSlideComplete
              : undefined
          }
        />
      ))}

      <ContactShadows
        position={[0, 0.01, 0]}
        opacity={0.4}
        scale={20}
        blur={2}
        far={12}
      />
    </>
  );
}

interface MazeScene3DProps {
  grid: Grid;
  hydrogens: HydrogenState[];
  activeHydrogenIndex: number;
  slideAnimation: SlideAnimation | null;
  onSlideComplete: () => void;
}

export function MazeScene3D(props: MazeScene3DProps) {
  return (
    <Canvas
      shadows
      dpr={[1, 2]}
      gl={{ antialias: true, alpha: false }}
      className="touch-none"
    >
      <Suspense fallback={null}>
        <MazeSceneContent {...props} />
      </Suspense>
    </Canvas>
  );
}
