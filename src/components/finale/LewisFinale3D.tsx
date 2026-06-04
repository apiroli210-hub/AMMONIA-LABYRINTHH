import { useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { ContactShadows, OrbitControls, PerspectiveCamera } from '@react-three/drei';
import type { Group } from 'three';
import { motion } from 'framer-motion';
import {
  bondElectronPair,
  H_NH3,
  H_SEPARATED,
  hydrogenValenceOffset,
  lerpTuple,
  LONE_PAIR_DIR,
  N_NH3,
  N_SEPARATED,
  nitrogenValenceOffsets,
} from '../../lib/chemistryLayout';
import { sq } from '../../locales/sq';
import { theme } from '../../lib/theme';
import { FinaleEffects } from './FinaleEffects';
import { AtomNucleus } from './atoms/AtomNucleus';
import { ValenceElectron } from './atoms/ValenceElectron';
import { CovalentBond } from './atoms/CovalentBond';
import {
  ReactionStatusPanel,
  type HydrogenLinkState,
} from './ReactionStatusPanel';

type LewisPhase = 'separated' | 'approach' | 'bonding' | 'complete';

function phaseFromTime(t: number): LewisPhase {
  if (t < 2.5) return 'separated';
  if (t < 4.5) return 'approach';
  if (t < 7.5) return 'bonding';
  return 'complete';
}

function perHBondProgress(bondT: number, index: number): number {
  const start = index * 0.22;
  return Math.min(Math.max((bondT - start) / 0.38, 0), 1);
}

function hStateFromProgress(p: number): HydrogenLinkState {
  if (p >= 1) return 'bonded';
  if (p > 0.12) return 'approaching';
  return 'waiting';
}

interface LewisMoleculesProps {
  onAnimationComplete: () => void;
  onStatusUpdate: (
    states: [HydrogenLinkState, HydrogenLinkState, HydrogenLinkState],
    progresses: [number, number, number],
  ) => void;
}

function LewisMolecules({ onAnimationComplete, onStatusUpdate }: LewisMoleculesProps) {
  const rootRef = useRef<Group>(null);
  const completedRef = useRef(false);
  const lastPhase = useRef<LewisPhase>('separated');

  const [phase, setPhase] = useState<LewisPhase>('separated');
  const [nPos, setNPos] = useState(N_SEPARATED);
  const [hPos, setHPos] = useState(H_SEPARATED);
  const [hBondProgress, setHBondProgress] = useState<[number, number, number]>([
    0, 0, 0,
  ]);
  const [showLonePair, setShowLonePair] = useState(false);

  const nValenceOffsets = useMemo(() => nitrogenValenceOffsets(), []);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const currentPhase = phaseFromTime(t);

    if (currentPhase !== lastPhase.current) {
      lastPhase.current = currentPhase;
    }
    setPhase(currentPhase);

    const approachT = Math.min(Math.max((t - 2.5) / 2, 0), 1);
    const bondT = Math.min(Math.max((t - 4.5) / 3, 0), 1);
    const easedApproach = 1 - (1 - approachT) ** 3;

    setNPos(
      currentPhase === 'separated'
        ? N_SEPARATED
        : lerpTuple(N_SEPARATED, N_NH3, easedApproach),
    );
    setHPos(
      H_SEPARATED.map((start, i) =>
        currentPhase === 'separated'
          ? start
          : lerpTuple(start, H_NH3[i], easedApproach),
      ),
    );

    const progresses: [number, number, number] = [
      perHBondProgress(bondT, 0),
      perHBondProgress(bondT, 1),
      perHBondProgress(bondT, 2),
    ];
    setHBondProgress(progresses);
    const states: [HydrogenLinkState, HydrogenLinkState, HydrogenLinkState] = [
      hStateFromProgress(progresses[0]),
      hStateFromProgress(progresses[1]),
      hStateFromProgress(progresses[2]),
    ];
    onStatusUpdate(states, progresses);

    setShowLonePair(currentPhase === 'complete' && bondT > 0.88);

    if (rootRef.current) {
      rootRef.current.rotation.y = t * 0.1;
    }

    if (t >= 9 && !completedRef.current) {
      completedRef.current = true;
      onAnimationComplete();
    }
  });

  const fadeFreeElectrons =
    phase === 'bonding' || phase === 'complete'
      ? 1 - Math.max(...hBondProgress)
      : 0;

  const lonePairPos = useMemo(() => {
    const r = 0.5;
    return [
      [
        nPos[0] + LONE_PAIR_DIR[0] * r,
        nPos[1] + LONE_PAIR_DIR[1] * r,
        nPos[2] + LONE_PAIR_DIR[2] * r,
      ] as const,
      [
        nPos[0] + LONE_PAIR_DIR[0] * (r + 0.16),
        nPos[1] + LONE_PAIR_DIR[1] * (r + 0.16),
        nPos[2] + LONE_PAIR_DIR[2] * (r + 0.16),
      ] as const,
    ];
  }, [nPos]);

  return (
    <group ref={rootRef}>
      <AtomNucleus position={nPos} element="N" />
      {hPos.map((pos, i) => (
        <AtomNucleus key={`h-${i}`} position={pos} element="H" />
      ))}

      {(phase === 'separated' || phase === 'approach') &&
        nValenceOffsets.map((offset, i) => (
          <ValenceElectron
            key={`n-e-${i}`}
            position={[
              nPos[0] + offset[0],
              nPos[1] + offset[1],
              nPos[2] + offset[2],
            ]}
            opacity={1 - fadeFreeElectrons}
            color={theme.electron}
          />
        ))}

      {(phase === 'separated' || phase === 'approach') &&
        hPos.map((pos, i) => (
          <ValenceElectron
            key={`h-e-${i}`}
            position={hydrogenValenceOffset(pos, nPos)}
            opacity={1 - fadeFreeElectrons}
            color={theme.hydrogen}
          />
        ))}

      {hPos.map((pos, i) =>
        hBondProgress[i] > 0.02 ? (
          <CovalentBond
            key={`bond-${i}`}
            from={nPos}
            to={pos}
            progress={hBondProgress[i]}
          />
        ) : null,
      )}

      {(phase === 'bonding' || phase === 'complete') &&
        hPos.map((pos, i) => {
          const p = hBondProgress[i];
          if (p < 0.1) return null;
          const [e1, e2] = bondElectronPair(nPos, pos, p);
          return (
            <group key={`pair-${i}`}>
              <ValenceElectron position={e1} opacity={p} color={theme.electronPair} />
              <ValenceElectron position={e2} opacity={p} color={theme.electronPair} />
            </group>
          );
        })}

      {showLonePair && (
        <group>
          <ValenceElectron position={[...lonePairPos[0]]} color={theme.lonePair} />
          <ValenceElectron position={[...lonePairPos[1]]} color={theme.lonePair} />
        </group>
      )}
    </group>
  );
}

function LewisScene(props: LewisMoleculesProps) {
  return (
    <>
      <FinaleEffects />
      <PerspectiveCamera makeDefault position={[0, 1.8, 8]} fov={44} />
      <OrbitControls
        enablePan={false}
        minDistance={5}
        maxDistance={14}
        enableDamping
        autoRotate
        autoRotateSpeed={0.35}
      />
      <LewisMolecules {...props} />
      <ContactShadows position={[0, -1.5, 0]} opacity={0.35} scale={14} blur={2} />
    </>
  );
}

interface LewisFinale3DProps {
  onComplete: () => void;
}

export function LewisFinale3D({ onComplete }: LewisFinale3DProps) {
  const [states, setStates] = useState<
    [HydrogenLinkState, HydrogenLinkState, HydrogenLinkState]
  >(['waiting', 'waiting', 'waiting']);
  const [progresses, setProgresses] = useState<[number, number, number]>([
    0, 0, 0,
  ]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
      className="flex w-full flex-col overflow-hidden rounded-2xl border border-maze-border bg-maze-bg shadow-lg"
    >
      <div className="border-b border-maze-border bg-maze-bg px-4 py-3 text-center">
        <h2 className="text-lg font-bold text-maze-text sm:text-xl">
          {sq.lewisTitle}
        </h2>
        <p className="text-sm text-maze-text-muted">{sq.lewisSubtitle}</p>
      </div>

      <div className="h-[min(48vh,400px)] w-full bg-maze-bg">
        <Canvas shadows dpr={[1, 2]} gl={{ antialias: true }}>
          <LewisScene
            onAnimationComplete={onComplete}
            onStatusUpdate={(s, p) => {
              setStates(s);
              setProgresses(p);
            }}
          />
        </Canvas>
      </div>

      <div className="border-y border-maze-border bg-maze-bg px-4 py-2 text-center font-mono text-sm text-maze-text-muted">
        ·N· + 3·H → <span className="font-semibold text-maze-text">NH₃</span>
        {showLonePairNote(states)}
      </div>

      <div className="bg-maze-surface p-4">
        <p className="mb-3 text-center text-xs font-semibold uppercase tracking-wide text-maze-text">
          {sq.lewisStatusHeading}
        </p>
        <ReactionStatusPanel states={states} progresses={progresses} />
      </div>
    </motion.div>
  );
}

function showLonePairNote(
  states: [HydrogenLinkState, HydrogenLinkState, HydrogenLinkState],
): string {
  if (states.every((s) => s === 'bonded')) {
    return ` · ${sq.lonePairLabel}`;
  }
  return '';
}
