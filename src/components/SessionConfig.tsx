import {Clock, Minus, Plus, Repeat} from 'lucide-react';
import {formatTimeClock, getCycleDuration} from '../data/presets';
import {BreathPattern, CountingMode} from '../types/breathing';

interface SessionConfigProps {
  pattern: BreathPattern;
  countingMode: CountingMode;
  targetCycles: number;
  targetMinutes: number;
  onCountingModeChange: (mode: CountingMode) => void;
  onTargetCyclesChange: (cycles: number) => void;
  onTargetMinutesChange: (minutes: number) => void;
}

const CYCLE_PRESETS = [4, 6, 8, 12, 16];
const TIME_PRESETS = [1, 3, 5, 10, 15];

export function SessionConfig({
  pattern,
  countingMode,
  targetCycles,
  targetMinutes,
  onCountingModeChange,
  onTargetCyclesChange,
  onTargetMinutesChange,
}: SessionConfigProps) {
  const cycleDuration = getCycleDuration(pattern);
  const totalTimeForCycles = targetCycles * cycleDuration;
  const estimatedCyclesForTime = ((targetMinutes * 60) / cycleDuration).toFixed(1);

  return (
    <div className="rounded-3xl border border-[var(--border-hairline)] bg-[var(--surface-panel)] p-5 sm:p-6 shadow-sm space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-lg font-medium tracking-tight text-[var(--text-primary)]">
            Session Target
          </h2>
          <p className="text-xs text-[var(--text-secondary)] mt-0.5">
            Count your session by breath cycles or total minutes
          </p>
        </div>

        {/* Segmented Mode Toggle */}
        <div
          role="group"
          aria-label="Session counting mode"
          className="inline-flex items-center gap-1 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-subtle)] p-1"
        >
          <button
            type="button"
            onClick={() => onCountingModeChange('cycles')}
            className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              countingMode === 'cycles'
                ? 'bg-[var(--surface-panel)] text-[var(--text-primary)] shadow-xs'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <Repeat className="w-3.5 h-3.5" />
            <span>By Cycles</span>
          </button>
          <button
            type="button"
            onClick={() => onCountingModeChange('time')}
            className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              countingMode === 'time'
                ? 'bg-[var(--surface-panel)] text-[var(--text-primary)] shadow-xs'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            <span>By Time</span>
          </button>
        </div>
      </div>

      {countingMode === 'cycles' ? (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            {CYCLE_PRESETS.map((count) => {
              const active = targetCycles === count;
              return (
                <button
                  key={count}
                  type="button"
                  onClick={() => onTargetCyclesChange(count)}
                  className={`min-h-[42px] flex-1 min-w-[54px] rounded-xl border px-3 py-2 font-mono text-sm font-medium tabular-nums transition-colors cursor-pointer ${
                    active
                      ? 'border-teal-600/60 dark:border-teal-400/60 bg-teal-500/10 text-teal-800 dark:text-teal-200'
                      : 'border-[var(--border-hairline)] bg-[var(--surface-subtle)]/50 text-[var(--text-primary)] hover:bg-[var(--surface-subtle)]'
                  }`}
                >
                  {count}
                </button>
              );
            })}
          </div>

          <div className="flex items-center justify-between gap-4 rounded-2xl border border-[var(--border-hairline)] bg-[var(--surface-subtle)]/40 px-4 py-3">
            <div className="text-xs sm:text-sm text-[var(--text-secondary)]">
              <span className="font-medium text-[var(--text-primary)]">Custom cycle count</span>
              <span className="mx-1.5" aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">
                {formatTimeClock(totalTimeForCycles)} total
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onTargetCyclesChange(Math.max(1, targetCycles - 1))}
                disabled={targetCycles <= 1}
                aria-label="Decrease cycles"
                className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-panel)] text-[var(--text-primary)] hover:bg-[var(--surface-subtle)] disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer transition-colors"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="w-14 text-center font-mono text-sm font-semibold tabular-nums text-[var(--text-primary)]">
                {targetCycles} cyc
              </span>
              <button
                type="button"
                onClick={() => onTargetCyclesChange(Math.min(60, targetCycles + 1))}
                disabled={targetCycles >= 60}
                aria-label="Increase cycles"
                className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-panel)] text-[var(--text-primary)] hover:bg-[var(--surface-subtle)] disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer transition-colors"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            {TIME_PRESETS.map((mins) => {
              const active = targetMinutes === mins;
              return (
                <button
                  key={mins}
                  type="button"
                  onClick={() => onTargetMinutesChange(mins)}
                  className={`min-h-[42px] flex-1 min-w-[54px] rounded-xl border px-3 py-2 font-mono text-sm font-medium tabular-nums transition-colors cursor-pointer ${
                    active
                      ? 'border-teal-600/60 dark:border-teal-400/60 bg-teal-500/10 text-teal-800 dark:text-teal-200'
                      : 'border-[var(--border-hairline)] bg-[var(--surface-subtle)]/50 text-[var(--text-primary)] hover:bg-[var(--surface-subtle)]'
                  }`}
                >
                  {mins}m
                </button>
              );
            })}
          </div>

          <div className="flex items-center justify-between gap-4 rounded-2xl border border-[var(--border-hairline)] bg-[var(--surface-subtle)]/40 px-4 py-3">
            <div className="text-xs sm:text-sm text-[var(--text-secondary)]">
              <span className="font-medium text-[var(--text-primary)]">Custom duration</span>
              <span className="mx-1.5" aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">~{estimatedCyclesForTime} cycles</span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onTargetMinutesChange(Math.max(1, targetMinutes - 1))}
                disabled={targetMinutes <= 1}
                aria-label="Decrease minutes"
                className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-panel)] text-[var(--text-primary)] hover:bg-[var(--surface-subtle)] disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer transition-colors"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="w-14 text-center font-mono text-sm font-semibold tabular-nums text-[var(--text-primary)]">
                {targetMinutes} min
              </span>
              <button
                type="button"
                onClick={() => onTargetMinutesChange(Math.min(60, targetMinutes + 1))}
                disabled={targetMinutes >= 60}
                aria-label="Increase minutes"
                className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-panel)] text-[var(--text-primary)] hover:bg-[var(--surface-subtle)] disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer transition-colors"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
