export const sq = {
  title: 'Labirinti i Amoniakut',
  subtitle: 'Lidh tre atomet e hidrogjenit me azotin',
  start: 'Fillo',
  nextPhase: 'Faza tjetër',
  reset: 'Rinis',
  restart: 'Rinis',
  phase: 'Faza',
  of: 'nga',
  timer: 'Koha',
  victoryTitle: 'Urime!',
  victoryTime: (time: string) =>
    `Koha juaj: ${time}. Sa më shpejt, aq më mirë!`,
  systemError: 'Gabim i sistemit',
  controls: 'WASD ose shigjetat për të lëvizur',
  docked: 'I lidhur',
  active: 'Aktiv',
  generating: 'Duke krijuar labirintin...',
  reactionTitle: 'Reaksioni kimik',
  reactionSubtitle: 'Formimi i amoniakut (NH₃)',
  reactionEquation: 'N + 3H → NH₃',
  reactionStatusHeading: 'Gjendja e tre atomeve të hidrogjenit',
  reactionHWaiting: (i: number) =>
    `H${i + 1} — larg nga azoti (N)`,
  reactionHConnecting: (i: number) =>
    `H${i + 1} — po afrohet; lidhja kovalente po formohet`,
  reactionHBonded: (i: number) =>
    `H${i + 1} — i lidhur me azotin`,
  reactionHDetail: (i: number, state: 'waiting' | 'approaching' | 'bonded') => {
    const details = [
      'Atomi i parë i hidrogjenit lëviz drejt qendrës së azotit dhe ndan elektronin me të.',
      'Atomi i dytë i hidrogjenit plotëson lidhjen kovalente të dytë N–H.',
      'Atomi i tretë i hidrogjenit mbyll strukturën piramidale të NH₃.',
    ];
    if (state === 'waiting') {
      return `${details[i]} Gjendja: në pritje.`;
    }
    if (state === 'approaching') {
      return `${details[i]} Gjendja: lidhja po krijohet.`;
    }
    return `${details[i]} Gjendja: lidhja u formua.`;
  },
  lewisStatusHeading: 'Formimi i tre lidhjeve N–H',
  lewisTitle: 'Struktura e Lewis',
  lewisSubtitle: 'Elektronet valencë dhe lidhjet kovalente',
  lewisNitrogen: 'Azot (N) — 5 elektrone valencë',
  lewisHydrogen: 'Hidrogjen (H) — 1 elektron valencë',
  bondForming: 'Formimi i lidhjeve…',
  lonePairLabel: 'Çift i pabaluar në azot',
  ammoniaFormed: 'Amoniaku u formua!',
  skipToResults: 'Vazhdo',
} as const;

export type LocaleKey = keyof typeof sq;
