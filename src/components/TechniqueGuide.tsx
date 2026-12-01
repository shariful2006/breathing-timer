import {ArrowUpRight} from 'lucide-react';
import {getCycleDuration} from '../data/presets';
import {BreathPattern} from '../types/breathing';

interface TechniqueGuideProps {
  presets: BreathPattern[];
  selectedPatternId: string;
  onLoadPattern: (patternId: string) => void;
}

export function TechniqueGuide({
  presets,
  selectedPatternId,
  onLoadPattern,
}: TechniqueGuideProps) {
  return (
    <section
      id="guide"
      aria-labelledby="guide-heading"
      className="pt-10 pb-16 border-t border-[var(--border-hairline)]"
    >
      <div className="max-w-2xl mb-8">
        <h2
          id="guide-heading"
          className="font-display text-2xl sm:text-3xl font-medium tracking-tight text-[var(--text-primary)] text-balance"
        >
          Rhythmic Patterns & When to Use Them
        </h2>
        <p className="mt-2 text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
          Each breath ratio shifts your autonomic tone. Longer exhales and gentle holds encourage parasympathetic recovery, while equal intervals anchor attention.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {presets.map((preset) => {
          const cycleDuration = getCycleDuration(preset);
          const isCurrent = selectedPatternId === preset.id;
          return (
            <article
              key={preset.id}
              className="flex flex-col justify-between rounded-2xl border border-[var(--border-hairline)] bg-[var(--surface-panel)] p-6"
            >
              <div>
                <div className="flex items-baseline justify-between gap-3">
                  <span className="font-mono text-xl font-semibold tabular-nums text-[var(--text-primary)]">
                    {preset.ratioLabel}
                  </span>
                  <span className="text-xs tabular-nums text-[var(--text-secondary)]">
                    {cycleDuration}s per cycle
                  </span>
                </div>

                <h3 className="mt-3 font-display text-lg font-medium text-[var(--text-primary)]">
                  {preset.name}
                </h3>
                <p className="mt-0.5 text-xs font-medium text-teal-700 dark:text-teal-300">
                  {preset.purpose}
                </p>

                <p className="mt-3 text-sm text-[var(--text-secondary)] leading-relaxed">
                  {preset.description}
                </p>

                <div className="mt-4 pt-3 border-t border-[var(--border-hairline)] text-xs font-mono tabular-nums text-[var(--text-secondary)]">
                  Inhale {preset.inhale}s
                  {preset.holdIn > 0 ? ` · Hold ${preset.holdIn}s` : ''}
                  {` · Exhale ${preset.exhale}s`}
                  {preset.holdOut > 0 ? ` · Rest ${preset.holdOut}s` : ''}
                </div>
              </div>

              <div className="mt-5">
                <button
                  type="button"
                  onClick={() => onLoadPattern(preset.id)}
                  className={`inline-flex min-h-[42px] w-full items-center justify-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                    isCurrent
                      ? 'bg-teal-700 dark:bg-teal-400 text-white dark:text-slate-950'
                      : 'border border-[var(--border-hairline)] bg-[var(--surface-subtle)] text-[var(--text-primary)] hover:bg-slate-200/70 dark:hover:bg-slate-800'
                  }`}
                >
                  <span>{isCurrent ? 'Active Pattern' : `Load ${preset.ratioLabel}`}</span>
                  {!isCurrent && <ArrowUpRight className="w-3.5 h-3.5" />}
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
