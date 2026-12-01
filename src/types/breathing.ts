export type BreathPhaseKey = 'inhale' | 'holdIn' | 'exhale' | 'holdOut';

export interface BreathPhase {
  key: BreathPhaseKey;
  label: string;
  guidance: string;
  duration: number; // seconds
}

export interface BreathPattern {
  id: string;
  name: string;
  ratioLabel: string;
  purpose: string;
  description: string;
  inhale: number;
  holdIn: number;
  exhale: number;
  holdOut: number;
  isCustom?: boolean;
}

export type CountingMode = 'cycles' | 'time';

export type SoundMode = 'chimes' | 'chimes-tick' | 'muted';

export type SessionStatus = 'idle' | 'running' | 'paused' | 'completed';

export interface SessionSnapshot {
  status: SessionStatus;
  elapsedSeconds: number;
  totalTargetSeconds: number;
  remainingSeconds: number;
  currentCycle: number;
  totalCyclesEstimate: number;
  activePhase: BreathPhase;
  phaseElapsedSeconds: number;
  phaseRemainingSeconds: number;
  phaseProgress: number; // 0 to 1
  cycleProgress: number; // 0 to 1
  overallProgress: number; // 0 to 1
  lungExpansion: number; // 0 (empty) to 1 (full), smoothly eased
}
