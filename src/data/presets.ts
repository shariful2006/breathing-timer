import {BreathPattern, BreathPhase} from '../types/breathing';

export const BUILTIN_PRESETS: BreathPattern[] = [
  {
    id: '4-2-6',
    name: 'Extended Exhale',
    ratioLabel: '4-2-6',
    purpose: 'Downshift & Calm',
    description:
      'A gentle 4-second inhale, brief 2-second pause, and unhurried 6-second exhale to activate the parasympathetic nervous system.',
    inhale: 4,
    holdIn: 2,
    exhale: 6,
    holdOut: 0,
  },
  {
    id: '4-8-7',
    name: 'Deep Release',
    ratioLabel: '4-8-7',
    purpose: 'Deep Tension Release',
    description:
      'Extended 8-second retention followed by a steady 7-second exhale to quiet racing thoughts and slow heart rate.',
    inhale: 4,
    holdIn: 8,
    exhale: 7,
    holdOut: 0,
  },
  {
    id: '4-7-8',
    name: 'Evening Wind-Down',
    ratioLabel: '4-7-8',
    purpose: 'Rest & Sleep Prep',
    description:
      'Classic tranquilizing breath popularized for evening relaxation and easing into restful sleep.',
    inhale: 4,
    holdIn: 7,
    exhale: 8,
    holdOut: 0,
  },
  {
    id: '4-4-4-4',
    name: 'Box Breathing',
    ratioLabel: '4-4-4-4',
    purpose: 'Clarity & Focus',
    description:
      'Four equal intervals of inhale, hold, exhale, and rest to steady attention and restore mental equilibrium.',
    inhale: 4,
    holdIn: 4,
    exhale: 4,
    holdOut: 4,
  },
  {
    id: '5-0-5',
    name: 'Coherent Resonance',
    ratioLabel: '5-0-5',
    purpose: 'Heart-Breath Balance',
    description:
      'Continuous, unheld 6-breaths-per-minute rhythm that synchronizes respiration with heart rate variability.',
    inhale: 5,
    holdIn: 0,
    exhale: 5,
    holdOut: 0,
  },
];

export const DEFAULT_CUSTOM_PATTERN: BreathPattern = {
  id: 'custom-draft',
  name: 'Personal Rhythm',
  ratioLabel: '4-2-6-0',
  purpose: 'Personalized Cadence',
  description: 'Your customized inhale, hold, exhale, and rest intervals.',
  inhale: 4,
  holdIn: 2,
  exhale: 6,
  holdOut: 0,
  isCustom: true,
};

export function formatRatioLabel(pattern: Pick<BreathPattern, 'inhale' | 'holdIn' | 'exhale' | 'holdOut'>): string {
  if (pattern.holdOut > 0) {
    return `${pattern.inhale}-${pattern.holdIn}-${pattern.exhale}-${pattern.holdOut}`;
  }
  return `${pattern.inhale}-${pattern.holdIn}-${pattern.exhale}`;
}

export function getCycleDuration(pattern: Pick<BreathPattern, 'inhale' | 'holdIn' | 'exhale' | 'holdOut'>): number {
  return Math.max(1, pattern.inhale + pattern.holdIn + pattern.exhale + pattern.holdOut);
}

export function getActivePhases(pattern: Pick<BreathPattern, 'inhale' | 'holdIn' | 'exhale' | 'holdOut'>): BreathPhase[] {
  const phases: BreathPhase[] = [
    {
      key: 'inhale',
      label: 'Inhale',
      guidance: 'Draw breath in smoothly through the nose',
      duration: Math.max(1, pattern.inhale),
    },
  ];

  if (pattern.holdIn > 0) {
    phases.push({
      key: 'holdIn',
      label: 'Hold',
      guidance: 'Rest gently at the top of the breath',
      duration: pattern.holdIn,
    });
  }

  phases.push({
    key: 'exhale',
    label: 'Exhale',
    guidance: 'Release slowly and soften the shoulders',
    duration: Math.max(1, pattern.exhale),
  });

  if (pattern.holdOut > 0) {
    phases.push({
      key: 'holdOut',
      label: 'Rest',
      guidance: 'Pause effortlessly before the next breath',
      duration: pattern.holdOut,
    });
  }

  return phases;
}

export function formatTimeClock(totalSeconds: number): string {
  const clamped = Math.max(0, Math.ceil(totalSeconds));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}
