import { useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { ContactShadows, OrbitControls, PerspectiveCamera } from '@react-three/drei';
import type { Group } from 'three';
import { motion } from 'framer-motion';
import type { Vector3Tuple } from 'three';
import {
  H_NH3,
  H_SEPARATED,
  lerpTuple,
  N_NH3,
  N_SEPARATED,
} from '../../lib/chemistryLayout';
import { sq } from '../../locales/sq';
import { FinaleEffects } from './FinaleEffects';
import { AtomNucleus } from './atoms/AtomNucleus';
import { CovalentBond } from './atoms/CovalentBond';
import {
  ReactionStatusPanel,
  type HydrogenLinkState,
} from './ReactionStatusPanel';

const BOND_THRESHOLDS = [0.42, 0.58, 0.74] as const;

function deriveHydrogenState(
  overallT: number,
  index: number,
): { state: HydrogenLinkState; progress: number } {
  const threshold = BOND_THRESHOLDS[index];
  const approachStart = threshold - 0.22;

  if (overallT >= threshold) {
    return { state: 'bonded', progress: 1 };
  }
  if (overallT >= approachStart) {
    const progress = (overallT - approachStart) / (threshold - approachStart);
    return { state: 'approaching', progress };
  }
  const progress = Math.min(overallT / approachStart, 0.35);
  return { state: 'waiting', progress };
}

interface ReactionMoleculesProps {
  onStatusUpdate: (
    states: [HydrogenLinkState, HydrogenLinkState, HydrogenLinkState],
    progresses: [number, number, number],
  ) => void;
}

function ReactionMolecules({ onStatusUpdate }: ReactionMoleculesProps) {
  const groupRef = useRef<Group>(null);
  const [nPos, setNPos] = useState<Vector3Tuple>(N_SEPARATED);
  const [hPos, setHPos] = useState<Vector3Tuple[]>(H_SEPARATED);
  const [bondProgress, setBondProgress] = useState<[number, number, number]>([
    0, 0, 0,
  ]);

  useFrame((state) => {
    const overallT = Math.min(state.clock.elapsedTime / 2.6, 1);
    const eased = 1 - (1 - overallT) ** 3;

    setNPos(lerpTuple(N_SEPARATED, N_NH3, eased));
    setHPos(H_SEPARATED.map((start, i) => lerpTuple(start, H_NH3[i], eased)));

    const statuses = [0, 1, 2].map((i) => deriveHydrogenState(overallT, i));
    const states = statuses.map((s) => s.state) as [
      HydrogenLinkState,
      HydrogenLinkState,
      HydrogenLinkState,
    ];
    const progresses = statuses.map((s) => s.progress) as [number, number, number];
    setBondProgress(progresses);
    onStatusUpdate(states, progresses);

    if (groupRef.current) {
      groupRef.current.rotation.y = state.clock.elapsedTime * 0.1;
    }
  });

  return (
    <group ref={groupRef}>
      <AtomNucleus position={nPos} element="N" />
      {hPos.map((pos, i) => (
        <AtomNucleus key={`h-${i}`} position={pos} element="H" />
      ))}
      {hPos.map((pos, i) =>
        bondProgress[i] > 0.05 ? (
          <CovalentBond
            key={`bond-${i}`}
            from={nPos}
            to={pos}
            progress={bondProgress[i]}
          />
        ) : null,
      )}
    </group>
  );
}

function ReactionScene({
  onStatusUpdate,
}: {
  onStatusUpdate: ReactionMoleculesProps['onStatusUpdate'];
}) {
  return (
    <>
      <FinaleEffects />
      <PerspectiveCamera makeDefault position={[0, 2.2, 7.8]} fov={42} />
      <OrbitControls
        enablePan={false}
        minDistance={5}
        maxDistance={12}
        enableDamping
        dampingFactor={0.08}
      />
      <ReactionMolecules onStatusUpdate={onStatusUpdate} />
      <ContactShadows position={[0, -1.2, 0]} opacity={0.35} scale={12} blur={2} />
    </>
  );
}

export function ReactionFinale3D() {
  const [states, setStates] = useState<
    [HydrogenLinkState, HydrogenLinkState, HydrogenLinkState]
  >(['waiting', 'waiting', 'waiting']);
  const [progresses, setProgresses] = useState<[number, number, number]>([
    0, 0, 0,
  ]);

  const handleStatusUpdate: ReactionMoleculesProps['onStatusUpdate'] = (
    nextStates,
    nextProgresses,
  ) => {
    setStates(nextStates);
    setProgresses(nextProgresses);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.45 }}
      className="flex w-full flex-col overflow-hidden rounded-2xl border border-maze-border bg-maze-bg shadow-lg"
    >
      <div className="border-b border-maze-border bg-maze-bg px-4 py-3 text-center">
        <h2 className="text-lg font-bold text-maze-text sm:text-xl">
          {sq.reactionTitle}
        </h2>
        <p className="text-sm text-maze-text-muted">{sq.reactionSubtitle}</p>
      </div>

      <div className="h-[min(48vh,400px)] w-full bg-maze-bg">
        <Canvas shadows dpr={[1, 2]} gl={{ antialias: true }}>
          <ReactionScene onStatusUpdate={handleStatusUpdate} />
        </Canvas>
      </div>

      <div className="border-y border-maze-border bg-maze-bg px-4 py-3 text-center">
        <p className="font-mono text-xl font-semibold text-maze-text sm:text-2xl">
          {sq.reactionEquation}
        </p>
        <p className="mt-1 text-xs text-maze-text-muted">N + 3 H → NH₃</p>
      </div>

      <div className="bg-maze-surface p-4">
        <p className="mb-3 text-center text-xs font-semibold uppercase tracking-wide text-maze-text">
          {sq.reactionStatusHeading}
        </p>
        <ReactionStatusPanel states={states} progresses={progresses} />
      </div>
    </motion.div>
  );
}
