import {Pause, Play, RotateCcw, Volume2, VolumeX} from 'lucide-react';
import {formatTimeClock, getActivePhases, getCycleDuration} from '../data/presets';
import {
  BreathPattern,
  BreathPhaseKey,
  CountingMode,
  SessionSnapshot,
  SoundMode,
} from '../types/breathing';

interface BreathingStageProps {
  pattern: BreathPattern;
  countingMode: CountingMode;
  targetCycles: number;
  targetMinutes: number;
  soundMode: SoundMode;
  onSoundModeChange: (mode: SoundMode) => void;
  snapshot: SessionSnapshot;
  onTogglePlayPause: () => void;
  onReset: () => void;
}

const PHASE_ACCENT: Record<
  BreathPhaseKey,
  {
    stroke: string;
    orbGlow: string;
    orbCore: string;
    text: string;
  }
> = {
  inhale: {
    stroke: 'stroke-teal-600 dark:stroke-teal-400',
    orbGlow: 'bg-teal-500/15 dark:bg-teal-400/15',
    orbCore: 'bg-teal-600/20 dark:bg-teal-400/20 border-teal-600/40 dark:border-teal-300/40',
    text: 'text-teal-700 dark:text-teal-300',
  },
  holdIn: {
    stroke: 'stroke-amber-600 dark:stroke-amber-400',
    orbGlow: 'bg-amber-500/15 dark:bg-amber-400/15',
    orbCore: 'bg-amber-500/20 dark:bg-amber-400/20 border-amber-600/40 dark:border-amber-300/40',
    text: 'text-amber-700 dark:text-amber-300',
  },
  exhale: {
    stroke: 'stroke-sky-700 dark:stroke-sky-400',
    orbGlow: 'bg-sky-500/15 dark:bg-sky-400/15',
    orbCore: 'bg-sky-600/20 dark:bg-sky-400/20 border-sky-600/40 dark:border-sky-300/40',
    text: 'text-sky-700 dark:text-sky-300',
  },
  holdOut: {
    stroke: 'stroke-slate-500 dark:stroke-slate-400',
    orbGlow: 'bg-slate-500/10 dark:bg-slate-400/10',
    orbCore: 'bg-slate-500/15 dark:bg-slate-400/15 border-slate-500/35 dark:border-slate-300/35',
    text: 'text-slate-600 dark:text-slate-300',
  },
};

export function BreathingStage({
  pattern,
  countingMode,
  targetCycles,
  soundMode,
  onSoundModeChange,
  snapshot,
  onTogglePlayPause,
  onReset,
}: BreathingStageProps) {
  const phases = getActivePhases(pattern);
  const cycleDuration = getCycleDuration(pattern);
  const activeKey = snapshot.activePhase.key;
  const accent = PHASE_ACCENT[activeKey];

  // SVG Ring Geometry
  const size = 340;
  const center = size / 2;
  const radius = 144;
  const circumference = 2 * Math.PI * radius;

  // Phase boundary markers along the outer track
  let cumulativeSec = 0;
  const phaseMarkers = phases.map((phase) => {
    const startAngleDeg = (cumulativeSec / cycleDuration) * 360 - 90;
    cumulativeSec += phase.duration;
    const rad = (startAngleDeg * Math.PI) / 180;
    return {
      key: phase.key,
      x1: center + (radius - 7) * Math.cos(rad),
      y1: center + (radius - 7) * Math.sin(rad),
      x2: center + (radius + 7) * Math.cos(rad),
      y2: center + (radius + 7) * Math.sin(rad),
    };
  });

  // Orb physical scale: maps lungExpansion (0..1) -> (0.56..1.0)
  const orbScale = 0.56 + snapshot.lungExpansion * 0.44;
  const outerHaloScale = 0.64 + snapshot.lungExpansion * 0.46;

  const isRunning = snapshot.status === 'running';
  const isPaused = snapshot.status === 'paused';
  const isCompleted = snapshot.status === 'completed';
  const isIdle = snapshot.status === 'idle';

  const displayPhaseCountdown = Math.max(1, Math.ceil(snapshot.phaseRemainingSeconds));
  const strokeDashoffset = circumference * (1 - snapshot.cycleProgress);

  const cycleSummary =
    countingMode === 'cycles'
      ? `Cycle ${snapshot.currentCycle} of ${targetCycles}`
      : `Cycle ${snapshot.currentCycle} · ~${snapshot.totalCyclesEstimate} total`;

  const primaryButtonLabel = isRunning
    ? 'Pause'
    : isPaused
      ? 'Resume'
      : isCompleted
        ? 'Breathe Again'
        : 'Start Session';

  return (
    <section
      aria-label="Breathing Timer Stage"
      className="flex flex-col items-center justify-between rounded-3xl border border-[var(--border-hairline)] bg-[var(--surface-panel)] p-6 sm:p-10 shadow-sm"
    >
      {/* Top quiet session context */}
      <div className="flex w-full flex-wrap items-center justify-between gap-3 text-sm text-[var(--text-secondary)]">
        <div className="flex items-center gap-2">
          <span className="font-medium text-[var(--text-primary)]">{pattern.name}</span>
          <span aria-hidden="true">·</span>
          <span className="font-mono tabular-nums">{pattern.ratioLabel}</span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">{cycleDuration}s cycle</span>
        </div>

        <div className="font-mono text-xs sm:text-sm tabular-nums text-[var(--text-secondary)]">
          {countingMode === 'cycles' ? `${targetCycles} cycles` : formatTimeClock(snapshot.totalTargetSeconds)}
        </div>
      </div>

      {/* Central Breathing Visualizer */}
      <div className="relative my-6 sm:my-10 flex items-center justify-center w-[280px] h-[280px] sm:w-[340px] sm:h-[340px]">
        {/* Ambient expanding halo */}
        <div
          aria-hidden="true"
          className={`absolute inset-6 rounded-full transition-colors duration-500 will-change-transform ${accent.orbGlow}`}
          style={{
            transform: `scale(${outerHaloScale.toFixed(4)})`,
            opacity: isIdle ? 0.55 : 0.9,
          }}
        />

        {/* Core breathing orb */}
        <div
          aria-hidden="true"
          className={`absolute inset-12 rounded-full border backdrop-blur-sm transition-colors duration-500 will-change-transform ${accent.orbCore}`}
          style={{
            transform: `scale(${orbScale.toFixed(4)})`,
          }}
        />

        {/* Precision SVG Cycle Ring */}
        <svg
          viewBox={`0 0 ${size} ${size}`}
          className="relative z-10 w-full h-full overflow-visible"
          aria-hidden="true"
        >
          {/* Base hairline circle */}
          <circle
            cx={center}
            cy={center}
            r={radius}
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            className="text-slate-900/10 dark:text-slate-100/10"
          />

          {/* Active cycle progress arc */}
          <circle
            cx={center}
            cy={center}
            r={radius}
            fill="none"
            strokeWidth="4"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={isIdle ? circumference : strokeDashoffset}
            transform={`rotate(-90 ${center} ${center})`}
            className={`${accent.stroke} transition-colors duration-300`}
          />

          {/* Proportional phase notch markers */}
          {phaseMarkers.map((m) => (
            <line
              key={m.key}
              x1={m.x1}
              y1={m.y1}
              x2={m.x2}
              y2={m.y2}
              stroke="currentColor"
              strokeWidth="1.5"
              className="text-slate-900/25 dark:text-slate-100/25"
            />
          ))}
        </svg>

        {/* Center Readout */}
        <div className="absolute inset-0 z-20 flex flex-col items-center justify-center px-8 text-center select-none">
          {isCompleted ? (
            <>
              <span className="text-xs font-medium tracking-wide text-teal-700 dark:text-teal-300">
                Session Complete
              </span>
              <div className="mt-2 font-display text-3xl sm:text-4xl font-medium tracking-tight text-[var(--text-primary)]">
                Well Done
              </div>
              <p className="mt-2 text-xs sm:text-sm text-[var(--text-secondary)] tabular-nums">
                {snapshot.currentCycle} cycles · {formatTimeClock(snapshot.totalTargetSeconds)}
              </p>
            </>
          ) : isIdle ? (
            <>
              <span className="text-xs font-medium text-[var(--text-secondary)]">
                Ready to begin
              </span>
              <div className="mt-1.5 font-mono text-4xl sm:text-5xl font-medium tracking-tight tabular-nums text-[var(--text-primary)]">
                {pattern.ratioLabel}
              </div>
              <p className="mt-2.5 max-w-[190px] text-xs text-[var(--text-secondary)] leading-relaxed">
                Press Start or Spacebar to begin your rhythm
              </p>
            </>
          ) : (
            <>
              <span className={`text-sm sm:text-base font-semibold tracking-wide ${accent.text}`}>
                {isPaused ? `${snapshot.activePhase.label} · Paused` : snapshot.activePhase.label}
              </span>
              <div
                className="mt-1 font-mono text-5xl sm:text-6xl font-semibold tracking-tight tabular-nums text-[var(--text-primary)]"
                aria-live="polite"
              >
                {displayPhaseCountdown}
              </div>
              <p className="mt-2 max-w-[185px] text-xs text-[var(--text-secondary)] leading-snug">
                {snapshot.activePhase.guidance}
              </p>
            </>
          )}
        </div>
      </div>

      {/* Phase timeline legend & dual Time + Cycle telemetry */}
      <div className="w-full space-y-5">
        {/* Phase sequence indicator */}
        <div className="flex items-center justify-center gap-3 sm:gap-5 text-xs sm:text-sm">
          {phases.map((phase) => {
            const isCurrent = !isIdle && !isCompleted && snapshot.activePhase.key === phase.key;
            return (
              <div
                key={phase.key}
                className={`flex items-center gap-1.5 transition-opacity duration-200 ${
                  isCurrent
                    ? 'font-semibold text-[var(--text-primary)] opacity-100'
                    : 'text-[var(--text-secondary)] opacity-70'
                }`}
              >
                <span>{phase.label}</span>
                <span className="font-mono tabular-nums">{phase.duration}s</span>
              </div>
            );
          })}
        </div>

        {/* Dual Time & Cycle Readout */}
        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm text-[var(--text-secondary)] tabular-nums">
            <span>{cycleSummary}</span>
            <span className="font-mono">
              {formatTimeClock(snapshot.elapsedSeconds)} elapsed ·{' '}
              {formatTimeClock(snapshot.remainingSeconds)} left
            </span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--surface-subtle)]">
            <div
              className="h-full rounded-full bg-teal-600 dark:bg-teal-400 transition-[width] duration-150 ease-out"
              style={{width: `${Math.round(snapshot.overallProgress * 1000) / 10}%`}}
            />
          </div>
        </div>

        {/* Primary Transport & Audio Controls */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onTogglePlayPause}
              className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-teal-700 dark:bg-teal-400 px-6 py-2.5 text-sm font-semibold text-white dark:text-slate-950 hover:bg-teal-800 dark:hover:bg-teal-300 active:scale-[0.98] transition-all whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-500"
            >
              {isRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              <span>{primaryButtonLabel}</span>
            </button>

            <button
              type="button"
              onClick={onReset}
              disabled={isIdle}
              aria-label="Reset session"
              className="inline-flex min-h-[46px] min-w-[46px] items-center justify-center gap-1.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-subtle)] px-4 py-2.5 text-sm font-medium text-[var(--text-primary)] hover:bg-slate-200/70 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-500"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Reset</span>
            </button>
          </div>

          {/* Segmented Audio Cue Selector */}
          <div
            role="group"
            aria-label="Audio cue mode"
            className="inline-flex items-center gap-1 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-subtle)] p-1"
          >
            <button
              type="button"
              onClick={() => onSoundModeChange('chimes')}
              className={`min-h-[36px] rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer inline-flex items-center gap-1.5 ${
                soundMode === 'chimes'
                  ? 'bg-[var(--surface-panel)] text-[var(--text-primary)] shadow-xs'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              <Volume2 className="w-3.5 h-3.5" />
              <span>Chimes</span>
            </button>
            <button
              type="button"
              onClick={() => onSoundModeChange('chimes-tick')}
              className={`min-h-[36px] rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                soundMode === 'chimes-tick'
                  ? 'bg-[var(--surface-panel)] text-[var(--text-primary)] shadow-xs'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              Chimes + Pulse
            </button>
            <button
              type="button"
              onClick={() => onSoundModeChange('muted')}
              aria-label="Mute audio cues"
              className={`min-h-[36px] rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer inline-flex items-center gap-1.5 ${
                soundMode === 'muted'
                  ? 'bg-[var(--surface-panel)] text-[var(--text-primary)] shadow-xs'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              <VolumeX className="w-3.5 h-3.5" />
              <span>Mute</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
