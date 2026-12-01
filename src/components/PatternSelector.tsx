import {Check, Minus, Plus, SlidersHorizontal, Trash2} from 'lucide-react';
import {useState} from 'react';
import {formatRatioLabel, getCycleDuration} from '../data/presets';
import {BreathPattern} from '../types/breathing';

interface PatternSelectorProps {
  presets: BreathPattern[];
  savedPatterns: BreathPattern[];
  selectedPatternId: string;
  customDraft: BreathPattern;
  onSelectPattern: (patternId: string) => void;
  onUpdateCustomDraft: (patch: Partial<Pick<BreathPattern, 'inhale' | 'holdIn' | 'exhale' | 'holdOut'>>) => void;
  onSaveCustomPattern: (name: string) => void;
  onDeleteSavedPattern: (id: string) => void;
}

interface PhaseControlRowProps {
  label: string;
  helper: string;
  value: number;
  min: number;
  max: number;
  accentBarClass: string;
  onChange: (next: number) => void;
}

function PhaseControlRow({
  label,
  helper,
  value,
  min,
  max,
  accentBarClass,
  onChange,
}: PhaseControlRowProps) {
  return (
    <div className="space-y-2 py-2.5 border-b border-[var(--border-hairline)] last:border-b-0">
      <div className="flex items-center justify-between gap-3">
        <div>
          <span className="text-sm font-medium text-[var(--text-primary)]">{label}</span>
          <span className="ml-2 text-xs text-[var(--text-secondary)]">{helper}</span>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => onChange(Math.max(min, value - 1))}
            disabled={value <= min}
            aria-label={`Decrease ${label}`}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-subtle)] text-[var(--text-primary)] hover:bg-slate-200/70 dark:hover:bg-slate-800 disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer transition-colors"
          >
            <Minus className="w-3.5 h-3.5" />
          </button>

          <span className="w-10 text-center font-mono text-sm font-semibold tabular-nums text-[var(--text-primary)]">
            {value}s
          </span>

          <button
            type="button"
            onClick={() => onChange(Math.min(max, value + 1))}
            disabled={value >= max}
            aria-label={`Increase ${label}`}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-subtle)] text-[var(--text-primary)] hover:bg-slate-200/70 dark:hover:bg-slate-800 disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <span className={`h-2 w-2 rounded-full shrink-0 ${accentBarClass}`} aria-hidden="true" />
        <input
          type="range"
          min={min}
          max={max}
          value={value}
          aria-label={`${label} duration in seconds`}
          onChange={(e) => onChange(Number(e.target.value))}
          className="cadence-slider w-full"
        />
      </div>
    </div>
  );
}

export function PatternSelector({
  presets,
  savedPatterns,
  selectedPatternId,
  customDraft,
  onSelectPattern,
  onUpdateCustomDraft,
  onSaveCustomPattern,
  onDeleteSavedPattern,
}: PatternSelectorProps) {
  const [newName, setNewName] = useState('');
  const [justSaved, setJustSaved] = useState(false);

  const isCustomSelected = selectedPatternId === customDraft.id;
  const customCycleTotal = getCycleDuration(customDraft);
  const breathsPerMin = (60 / customCycleTotal).toFixed(1);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newName.trim();
    const fallbackName = `Custom ${formatRatioLabel(customDraft)}`;
    onSaveCustomPattern(trimmed || fallbackName);
    setNewName('');
    setJustSaved(true);
    setTimeout(() => setJustSaved(false), 1800);
  };

  return (
    <div className="rounded-3xl border border-[var(--border-hairline)] bg-[var(--surface-panel)] p-5 sm:p-6 shadow-sm space-y-5">
      <div className="flex items-baseline justify-between gap-4">
        <div>
          <h2 className="font-display text-lg font-medium tracking-tight text-[var(--text-primary)]">
            Breath Pattern
          </h2>
          <p className="text-xs text-[var(--text-secondary)] mt-0.5">
            Select a preset ratio or build your own rhythm
          </p>
        </div>
        <button
          type="button"
          onClick={() => onSelectPattern(customDraft.id)}
          className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            isCustomSelected
              ? 'bg-teal-700 dark:bg-teal-400 text-white dark:text-slate-950'
              : 'border border-[var(--border-hairline)] bg-[var(--surface-subtle)] text-[var(--text-primary)] hover:bg-slate-200/70 dark:hover:bg-slate-800'
          }`}
        >
          <SlidersHorizontal className="w-3.5 h-3.5" />
          <span>Custom Timer</span>
        </button>
      </div>

      {/* Preset Rhythm Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        {presets.map((preset) => {
          const active = selectedPatternId === preset.id;
          const total = getCycleDuration(preset);
          return (
            <button
              key={preset.id}
              type="button"
              onClick={() => onSelectPattern(preset.id)}
              className={`group flex flex-col justify-between rounded-2xl border p-3.5 text-left transition-all cursor-pointer min-h-[82px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-500 ${
                active
                  ? 'border-teal-600/60 dark:border-teal-400/60 bg-teal-500/8 dark:bg-teal-400/10'
                  : 'border-[var(--border-hairline)] bg-[var(--surface-subtle)]/50 hover:bg-[var(--surface-subtle)]'
              }`}
            >
              <div className="flex items-center justify-between gap-2 w-full">
                <span className="font-mono text-base font-semibold tabular-nums text-[var(--text-primary)]">
                  {preset.ratioLabel}
                </span>
                <span className="text-xs tabular-nums text-[var(--text-secondary)]">
                  {total}s
                </span>
              </div>
              <div className="mt-1.5 flex items-center justify-between gap-2 w-full">
                <span className="text-xs font-medium text-[var(--text-primary)] truncate">
                  {preset.name}
                </span>
                <span className="text-[11px] text-[var(--text-secondary)] truncate">
                  {preset.purpose}
                </span>
              </div>
            </button>
          );
        })}

        {/* Custom trigger card in grid */}
        <button
          type="button"
          onClick={() => onSelectPattern(customDraft.id)}
          className={`flex flex-col justify-between rounded-2xl border p-3.5 text-left transition-all cursor-pointer min-h-[82px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-500 ${
            isCustomSelected
              ? 'border-teal-600/60 dark:border-teal-400/60 bg-teal-500/8 dark:bg-teal-400/10'
              : 'border-dashed border-[var(--border-hairline)] bg-transparent hover:bg-[var(--surface-subtle)]/60'
          }`}
        >
          <div className="flex items-center justify-between gap-2 w-full">
            <span className="font-mono text-base font-semibold tabular-nums text-[var(--text-primary)]">
              {formatRatioLabel(customDraft)}
            </span>
            <span className="text-xs tabular-nums text-[var(--text-secondary)]">
              {customCycleTotal}s
            </span>
          </div>
          <div className="mt-1.5 flex items-center justify-between gap-2 w-full">
            <span className="text-xs font-medium text-[var(--text-primary)]">
              Personalize
            </span>
            <span className="text-[11px] text-[var(--text-secondary)]">
              Edit 4 phases
            </span>
          </div>
        </button>
      </div>

      {/* Saved User Patterns (if any) */}
      {savedPatterns.length > 0 && (
        <div className="space-y-2 pt-1">
          <div className="text-xs font-medium text-[var(--text-secondary)]">
            Saved Personal Patterns
          </div>
          <div className="space-y-1.5">
            {savedPatterns.map((saved) => {
              const active = selectedPatternId === saved.id;
              const total = getCycleDuration(saved);
              return (
                <div
                  key={saved.id}
                  className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2 transition-colors ${
                    active
                      ? 'border-teal-600/60 dark:border-teal-400/60 bg-teal-500/8 dark:bg-teal-400/10'
                      : 'border-[var(--border-hairline)] bg-[var(--surface-subtle)]/40 hover:bg-[var(--surface-subtle)]'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => onSelectPattern(saved.id)}
                    className="flex flex-1 items-center justify-between gap-3 text-left min-h-[36px] cursor-pointer"
                  >
                    <span className="text-sm font-medium text-[var(--text-primary)] truncate">
                      {saved.name}
                    </span>
                    <span className="font-mono text-xs tabular-nums text-[var(--text-secondary)] shrink-0">
                      {saved.ratioLabel} · {total}s
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteSavedPattern(saved.id)}
                    aria-label={`Delete ${saved.name}`}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[var(--text-secondary)] hover:text-rose-500 hover:bg-rose-500/10 transition-colors cursor-pointer shrink-0"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Expanded Custom Rhythm Personalizer */}
      {isCustomSelected && (
        <div className="pt-4 border-t border-[var(--border-hairline)] space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                Customize Your Rhythm
              </h3>
              <p className="text-xs text-[var(--text-secondary)] tabular-nums">
                {customCycleTotal}s per cycle · {breathsPerMin} breaths/min
              </p>
            </div>
            <span className="font-mono text-sm font-semibold tabular-nums text-teal-700 dark:text-teal-300">
              {formatRatioLabel(customDraft)}
            </span>
          </div>

          {/* Proportional phase bar */}
          <div
            aria-hidden="true"
            className="flex h-2 w-full overflow-hidden rounded-full bg-[var(--surface-subtle)] gap-0.5"
          >
            <div
              className="bg-teal-600 dark:bg-teal-400 transition-all duration-150"
              style={{width: `${(customDraft.inhale / customCycleTotal) * 100}%`}}
            />
            {customDraft.holdIn > 0 && (
              <div
                className="bg-amber-500 dark:bg-amber-400 transition-all duration-150"
                style={{width: `${(customDraft.holdIn / customCycleTotal) * 100}%`}}
              />
            )}
            <div
              className="bg-sky-600 dark:bg-sky-400 transition-all duration-150"
              style={{width: `${(customDraft.exhale / customCycleTotal) * 100}%`}}
            />
            {customDraft.holdOut > 0 && (
              <div
                className="bg-slate-400 dark:bg-slate-500 transition-all duration-150"
                style={{width: `${(customDraft.holdOut / customCycleTotal) * 100}%`}}
              />
            )}
          </div>

          {/* 4-Phase Sliders */}
          <div>
            <PhaseControlRow
              label="Inhale"
              helper="Breathe in"
              value={customDraft.inhale}
              min={1}
              max={20}
              accentBarClass="bg-teal-600 dark:bg-teal-400"
              onChange={(inhale) => onUpdateCustomDraft({inhale})}
            />
            <PhaseControlRow
              label="Hold"
              helper="Set 0s to skip"
              value={customDraft.holdIn}
              min={0}
              max={20}
              accentBarClass="bg-amber-500 dark:bg-amber-400"
              onChange={(holdIn) => onUpdateCustomDraft({holdIn})}
            />
            <PhaseControlRow
              label="Exhale"
              helper="Breathe out"
              value={customDraft.exhale}
              min={1}
              max={20}
              accentBarClass="bg-sky-600 dark:bg-sky-400"
              onChange={(exhale) => onUpdateCustomDraft({exhale})}
            />
            <PhaseControlRow
              label="Rest"
              helper="Post-exhale pause"
              value={customDraft.holdOut}
              min={0}
              max={20}
              accentBarClass="bg-slate-400 dark:bg-slate-500"
              onChange={(holdOut) => onUpdateCustomDraft({holdOut})}
            />
          </div>

          {/* Save Custom Pattern Form */}
          <form onSubmit={handleSave} className="flex items-center gap-2 pt-1">
            <input
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              maxLength={32}
              placeholder={`Name pattern (e.g. Morning ${formatRatioLabel(customDraft)})`}
              aria-label="Custom pattern name"
              className="flex-1 min-w-0 min-h-[42px] rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-subtle)] px-3.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-secondary)]/70 focus:outline-2 focus:outline-teal-500"
            />
            <button
              type="submit"
              className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl bg-[var(--text-primary)] px-4 py-2 text-xs font-semibold text-[var(--surface-panel)] hover:opacity-90 transition-opacity whitespace-nowrap shrink-0 cursor-pointer"
            >
              {justSaved ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>Saved</span>
                </>
              ) : (
                <span>Save Pattern</span>
              )}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
