# Ammonia Labyrinth v3.0

Labirint 15×15 me lëvizje rrëshqitëse (stil Tomb of the Mask): lidh tre atomet e hidrogjenit me qendrën e azotit, në tre faza me vështirësi në rritje.

## Stack

- React + TypeScript (Vite)
- Tailwind CSS v4
- Framer Motion
- React Three Fiber (3D maze, atoms, bloom)

## Komanda

```bash
npm install
npm run dev
```

## Struktura

- `src/lib/mazeGenerator.ts` — `generateSolvableMaze`, `validateMaze`, `isSolvable` (BFS)
- `src/components/GameEngine.tsx` — fizika rrëshqitëse dhe progresioni i fazave
- `src/components/three/` — labirint 3D, mure instanced, animacion rrëshqitjeje
- `src/locales/sq.ts` — të gjitha stringjet e UI në shqip
- `src/hooks/useTimer.ts` — kronometri nga Faza 1 deri në përfundimin e Fazës 3

## Kontrollet

WASD / shigjetat / swipe në mobile.

## Përfundimi (Finale)

Pas Fazës 3: animacion 3D i reaksionit **N + 3H → NH₃**, pastaj (pas 3s) struktura Lewis 3D me formimin e lidhjeve kovalente dhe çiftit të pabaluar.
