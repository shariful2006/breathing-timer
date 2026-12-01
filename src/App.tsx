import {Moon, Sun} from 'lucide-react';
import {useCallback, useEffect, useMemo, useState} from 'react';
import {BreathingStage} from './components/BreathingStage';
import {PatternSelector} from './components/PatternSelector';
import {SessionConfig} from './components/SessionConfig';
import {TechniqueGuide} from './components/TechniqueGuide';
import {
  BUILTIN_PRESETS,
  DEFAULT_CUSTOM_PATTERN,
  formatRatioLabel,
} from './data/presets';
import {useBreathingTimer} from './hooks/useBreathingTimer';
import {BreathPattern, CountingMode, SoundMode} from './types/breathing';

const STORAGE_KEYS = {
  savedPatterns: 'cadence_saved_patterns_v1',
  customDraft: 'cadence_custom_draft_v1',
  theme: 'cadence_theme_v1',
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.theme);
      if (saved === 'light') return false;
      if (saved === 'dark') return true;
    } catch {
      // Ignore storage access errors
    }
    return true;
  });

  const [savedPatterns, setSavedPatterns] = useState<BreathPattern[]>(() =>
    readStorage<BreathPattern[]>(STORAGE_KEYS.savedPatterns, []),
  );

  const [customDraft, setCustomDraft] = useState<BreathPattern>(() =>
    readStorage<BreathPattern>(STORAGE_KEYS.customDraft, DEFAULT_CUSTOM_PATTERN),
  );

  const [selectedPatternId, setSelectedPatternId] = useState<string>('4-2-6');
  const [countingMode, setCountingMode] = useState<CountingMode>('cycles');
  const [targetCycles, setTargetCycles] = useState<number>(6);
  const [targetMinutes, setTargetMinutes] = useState<number>(3);
  const [soundMode, setSoundMode] = useState<SoundMode>('chimes');

  // Sync dark mode class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(STORAGE_KEYS.theme, isDark ? 'dark' : 'light');
    } catch {
      // Ignore storage errors
    }
  }, [isDark]);

  // Persist custom draft & saved patterns
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.customDraft, JSON.stringify(customDraft));
    } catch {
      // Ignore storage errors
    }
  }, [customDraft]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.savedPatterns, JSON.stringify(savedPatterns));
    } catch {
      // Ignore storage errors
    }
  }, [savedPatterns]);

  const activePattern = useMemo<BreathPattern>(() => {
    if (selectedPatternId === customDraft.id) {
      return customDraft;
    }
    const builtin = BUILTIN_PRESETS.find((p) => p.id === selectedPatternId);
    if (builtin) return builtin;
    const saved = savedPatterns.find((p) => p.id === selectedPatternId);
    if (saved) return saved;
    return BUILTIN_PRESETS[0];
  }, [selectedPatternId, customDraft, savedPatterns]);

  const {snapshot, togglePlayPause, reset} = useBreathingTimer({
    pattern: activePattern,
    countingMode,
    targetCycles,
    targetMinutes,
    soundMode,
  });

  // Keyboard shortcuts: Space to start/pause, R to reset
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable)
      ) {
        return;
      }

      if (e.code === 'Space') {
        e.preventDefault();
        togglePlayPause();
      } else if (e.key === 'r' || e.key === 'R') {
        if (!e.metaKey && !e.ctrlKey && !e.altKey) {
          e.preventDefault();
          reset();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [togglePlayPause, reset]);

  const handleUpdateCustomDraft = useCallback(
    (patch: Partial<Pick<BreathPattern, 'inhale' | 'holdIn' | 'exhale' | 'holdOut'>>) => {
      setCustomDraft((prev) => {
        const next = {...prev, ...patch};
        return {
          ...next,
          ratioLabel: formatRatioLabel(next),
        };
      });
    },
    [],
  );

  const handleSaveCustomPattern = useCallback(
    (name: string) => {
      const id = `custom-${Date.now()}`;
      const newPattern: BreathPattern = {
        id,
        name,
        ratioLabel: formatRatioLabel(customDraft),
        purpose: 'Saved Custom Rhythm',
        description: 'Personalized breath pattern saved locally.',
        inhale: customDraft.inhale,
        holdIn: customDraft.holdIn,
        exhale: customDraft.exhale,
        holdOut: customDraft.holdOut,
        isCustom: true,
      };
      setSavedPatterns((prev) => [newPattern, ...prev]);
      setSelectedPatternId(id);
    },
    [customDraft],
  );

  const handleDeleteSavedPattern = useCallback(
    (id: string) => {
      setSavedPatterns((prev) => prev.filter((p) => p.id !== id));
      if (selectedPatternId === id) {
        setSelectedPatternId(BUILTIN_PRESETS[0].id);
      }
    },
    [selectedPatternId],
  );

  const handleLoadFromGuide = useCallback((patternId: string) => {
    setSelectedPatternId(patternId);
    window.scrollTo({top: 0, behavior: 'smooth'});
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-[var(--surface-canvas)] text-[var(--text-primary)]">
      {/* Three-Zone Top Bar */}
      <header className="border-b border-[var(--border-hairline)] bg-[var(--surface-canvas)]/90 backdrop-blur-md sticky top-0 z-30">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8 h-16">
          {/* Zone 1: Single-element Brand Wordmark */}
          <a
            href="#timer"
            className="font-display text-xl font-medium tracking-tight text-[var(--text-primary)] whitespace-nowrap shrink-0"
          >
            Cadence
          </a>

          {/* Zone 2: Concise single-line nav links */}
          <nav
            aria-label="Primary"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-[var(--text-secondary)]"
          >
            <a
              href="#timer"
              className="hover:text-[var(--text-primary)] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Timer
            </a>
            <a
              href="#patterns"
              className="hover:text-[var(--text-primary)] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Patterns
            </a>
            <a
              href="#guide"
              className="hover:text-[var(--text-primary)] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Technique Guide
            </a>
          </nav>

          {/* Zone 3: Single primary header action */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => setIsDark((prev) => !prev)}
              aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-panel)] px-3.5 py-2 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--surface-subtle)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {isDark ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
              <span>{isDark ? 'Daylight' : 'Twilight'}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main id="timer" className="flex-1 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 pt-6 sm:pt-10">
        {/* Compact Editorial Intro */}
        <div className="mb-6 sm:mb-8 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
          <div>
            <h1 className="font-display text-2xl sm:text-4xl font-medium tracking-tight text-[var(--text-primary)] text-balance">
              Rhythmic Breath Timer
            </h1>
            <p className="mt-1.5 text-sm sm:text-base text-[var(--text-secondary)] max-w-2xl">
              Pace your nervous system by breath cycles or session duration using 4-2-6, 4-8-7, or a custom cadence.
            </p>
          </div>
        </div>

        {/* Two-Zone Workspace */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start pb-14">
          <div className="lg:col-span-7">
            <BreathingStage
              pattern={activePattern}
              countingMode={countingMode}
              targetCycles={targetCycles}
              targetMinutes={targetMinutes}
              soundMode={soundMode}
              onSoundModeChange={setSoundMode}
              snapshot={snapshot}
              onTogglePlayPause={togglePlayPause}
              onReset={reset}
            />
          </div>

          <div id="patterns" className="lg:col-span-5 space-y-6">
            <SessionConfig
              pattern={activePattern}
              countingMode={countingMode}
              targetCycles={targetCycles}
              targetMinutes={targetMinutes}
              onCountingModeChange={setCountingMode}
              onTargetCyclesChange={setTargetCycles}
              onTargetMinutesChange={setTargetMinutes}
            />

            <PatternSelector
              presets={BUILTIN_PRESETS}
              savedPatterns={savedPatterns}
              selectedPatternId={selectedPatternId}
              customDraft={customDraft}
              onSelectPattern={setSelectedPatternId}
              onUpdateCustomDraft={handleUpdateCustomDraft}
              onSaveCustomPattern={handleSaveCustomPattern}
              onDeleteSavedPattern={handleDeleteSavedPattern}
            />
          </div>
        </div>

        {/* Technique Reference */}
        <TechniqueGuide
          presets={BUILTIN_PRESETS}
          selectedPatternId={selectedPatternId}
          onLoadPattern={handleLoadFromGuide}
        />
      </main>

      {/* Quiet Footer */}
      <footer className="border-t border-[var(--border-hairline)] py-6">
        <div className="mx-auto flex max-w-7xl flex-col sm:flex-row items-center justify-between gap-3 px-4 sm:px-6 lg:px-8 text-xs text-[var(--text-secondary)]">
          <span>Cadence · Guided Rhythmic Breathing</span>
          <span>Shortcuts: Space to start or pause · R to reset</span>
        </div>
      </footer>
    </div>
  );
}
