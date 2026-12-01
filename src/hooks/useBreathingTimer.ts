import {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {getActivePhases, getCycleDuration} from '../data/presets';
import {
  BreathPattern,
  BreathPhase,
  CountingMode,
  SessionSnapshot,
  SessionStatus,
  SoundMode,
} from '../types/breathing';
import {breathAudio} from '../utils/audio';

interface UseBreathingTimerOptions {
  pattern: BreathPattern;
  countingMode: CountingMode;
  targetCycles: number;
  targetMinutes: number;
  soundMode: SoundMode;
}

function computeSnapshot(
  status: SessionStatus,
  elapsedSeconds: number,
  pattern: BreathPattern,
  countingMode: CountingMode,
  targetCycles: number,
  targetMinutes: number,
): SessionSnapshot {
  const phases = getActivePhases(pattern);
  const cycleDuration = getCycleDuration(pattern);
  const totalTargetSeconds =
    countingMode === 'cycles'
      ? Math.max(1, targetCycles) * cycleDuration
      : Math.max(1, targetMinutes) * 60;

  const clampedElapsed = Math.min(Math.max(0, elapsedSeconds), totalTargetSeconds);
  const remainingSeconds = Math.max(0, totalTargetSeconds - clampedElapsed);
  const totalCyclesEstimate =
    countingMode === 'cycles'
      ? Math.max(1, targetCycles)
      : Number((totalTargetSeconds / cycleDuration).toFixed(1));

  if (status === 'idle') {
    const firstPhase = phases[0];
    return {
      status,
      elapsedSeconds: 0,
      totalTargetSeconds,
      remainingSeconds: totalTargetSeconds,
      currentCycle: 1,
      totalCyclesEstimate,
      activePhase: firstPhase,
      phaseElapsedSeconds: 0,
      phaseRemainingSeconds: firstPhase.duration,
      phaseProgress: 0,
      cycleProgress: 0,
      overallProgress: 0,
      lungExpansion: 0.25,
    };
  }

  if (status === 'completed') {
    const lastPhase = phases[phases.length - 1];
    return {
      status,
      elapsedSeconds: totalTargetSeconds,
      totalTargetSeconds,
      remainingSeconds: 0,
      currentCycle:
        countingMode === 'cycles'
          ? targetCycles
          : Math.max(1, Math.round(totalTargetSeconds / cycleDuration)),
      totalCyclesEstimate,
      activePhase: lastPhase,
      phaseElapsedSeconds: lastPhase.duration,
      phaseRemainingSeconds: 0,
      phaseProgress: 1,
      cycleProgress: 1,
      overallProgress: 1,
      lungExpansion: 0.32,
    };
  }

  const rawCycleIndex = Math.floor(clampedElapsed / cycleDuration);
  const currentCycle =
    countingMode === 'cycles'
      ? Math.min(targetCycles, rawCycleIndex + 1)
      : rawCycleIndex + 1;

  const timeInCycle = clampedElapsed % cycleDuration;
  const cycleProgress = Math.min(1, timeInCycle / cycleDuration);

  let cursor = 0;
  let activePhase: BreathPhase = phases[0];
  let phaseElapsedSeconds = 0;

  for (const phase of phases) {
    if (timeInCycle < cursor + phase.duration || phase === phases[phases.length - 1]) {
      activePhase = phase;
      phaseElapsedSeconds = Math.max(0, Math.min(phase.duration, timeInCycle - cursor));
      break;
    }
    cursor += phase.duration;
  }

  const phaseRemainingSeconds = Math.max(0, activePhase.duration - phaseElapsedSeconds);
  const phaseProgress = Math.min(1, Math.max(0, phaseElapsedSeconds / activePhase.duration));

  let lungExpansion = 0.25;
  switch (activePhase.key) {
    case 'inhale':
      lungExpansion = 0.5 - 0.5 * Math.cos(Math.PI * phaseProgress);
      break;
    case 'holdIn':
      lungExpansion = 1;
      break;
    case 'exhale':
      lungExpansion = 0.5 + 0.5 * Math.cos(Math.PI * phaseProgress);
      break;
    case 'holdOut':
      lungExpansion = 0;
      break;
  }

  return {
    status,
    elapsedSeconds: clampedElapsed,
    totalTargetSeconds,
    remainingSeconds,
    currentCycle,
    totalCyclesEstimate,
    activePhase,
    phaseElapsedSeconds,
    phaseRemainingSeconds,
    phaseProgress,
    cycleProgress,
    overallProgress: Math.min(1, clampedElapsed / totalTargetSeconds),
    lungExpansion,
  };
}

export function useBreathingTimer({
  pattern,
  countingMode,
  targetCycles,
  targetMinutes,
  soundMode,
}: UseBreathingTimerOptions) {
  const [status, setStatus] = useState<SessionStatus>('idle');
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  const statusRef = useRef<SessionStatus>('idle');
  const accumulatedMsRef = useRef(0);
  const lastFrameTimeRef = useRef<number | null>(null);
  const rafIdRef = useRef<number | null>(null);
  const prevPhaseMarkerRef = useRef<string | null>(null);
  const prevTickSecondRef = useRef<number | null>(null);

  const cycleDuration = useMemo(() => getCycleDuration(pattern), [pattern]);
  const totalTargetSeconds = useMemo(
    () =>
      countingMode === 'cycles'
        ? Math.max(1, targetCycles) * cycleDuration
        : Math.max(1, targetMinutes) * 60,
    [countingMode, targetCycles, targetMinutes, cycleDuration],
  );

  // Reset cleanly if configuration changes
  useEffect(() => {
    if (rafIdRef.current !== null) {
      cancelAnimationFrame(rafIdRef.current);
      rafIdRef.current = null;
    }
    statusRef.current = 'idle';
    accumulatedMsRef.current = 0;
    lastFrameTimeRef.current = null;
    prevPhaseMarkerRef.current = null;
    prevTickSecondRef.current = null;
    setStatus('idle');
    setElapsedSeconds(0);
  }, [
    pattern.id,
    pattern.inhale,
    pattern.holdIn,
    pattern.exhale,
    pattern.holdOut,
    countingMode,
    targetCycles,
    targetMinutes,
  ]);

  const snapshot = useMemo(
    () =>
      computeSnapshot(
        status,
        elapsedSeconds,
        pattern,
        countingMode,
        targetCycles,
        targetMinutes,
      ),
    [status, elapsedSeconds, pattern, countingMode, targetCycles, targetMinutes],
  );

  // Audio feedback on phase change & optional second tick
  useEffect(() => {
    if (status !== 'running' || soundMode === 'muted') return;

    const marker = `${snapshot.currentCycle}:${snapshot.activePhase.key}`;
    const remainingCeil = Math.max(1, Math.ceil(snapshot.phaseRemainingSeconds));

    if (prevPhaseMarkerRef.current !== marker) {
      prevPhaseMarkerRef.current = marker;
      prevTickSecondRef.current = remainingCeil;
      breathAudio.playPhaseCue(snapshot.activePhase.key);
      return;
    }

    if (
      soundMode === 'chimes-tick' &&
      prevTickSecondRef.current !== null &&
      remainingCeil !== prevTickSecondRef.current
    ) {
      prevTickSecondRef.current = remainingCeil;
      breathAudio.playSecondTick();
    }
  }, [
    status,
    soundMode,
    snapshot.currentCycle,
    snapshot.activePhase.key,
    snapshot.phaseRemainingSeconds,
  ]);

  // Animation loop
  useEffect(() => {
    if (status !== 'running') {
      if (rafIdRef.current !== null) {
        cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = null;
      }
      lastFrameTimeRef.current = null;
      return;
    }

    const tick = (now: number) => {
      if (statusRef.current !== 'running') return;

      if (lastFrameTimeRef.current !== null) {
        accumulatedMsRef.current += now - lastFrameTimeRef.current;
      }
      lastFrameTimeRef.current = now;

      const nextElapsed = accumulatedMsRef.current / 1000;
      if (nextElapsed >= totalTargetSeconds) {
        accumulatedMsRef.current = totalTargetSeconds * 1000;
        statusRef.current = 'completed';
        setElapsedSeconds(totalTargetSeconds);
        setStatus('completed');
        if (soundMode !== 'muted') {
          breathAudio.playComplete();
        }
        return;
      }

      setElapsedSeconds(nextElapsed);
      rafIdRef.current = requestAnimationFrame(tick);
    };

    lastFrameTimeRef.current = performance.now();
    rafIdRef.current = requestAnimationFrame(tick);

    return () => {
      if (rafIdRef.current !== null) {
        cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = null;
      }
    };
  }, [status, totalTargetSeconds, soundMode]);

  const start = useCallback(() => {
    breathAudio.unlock();
    if (statusRef.current === 'completed' || statusRef.current === 'idle') {
      accumulatedMsRef.current = 0;
      prevPhaseMarkerRef.current = null;
      prevTickSecondRef.current = null;
      setElapsedSeconds(0);
    }
    statusRef.current = 'running';
    setStatus('running');
  }, []);

  const pause = useCallback(() => {
    if (statusRef.current !== 'running') return;
    statusRef.current = 'paused';
    setStatus('paused');
  }, []);

  const togglePlayPause = useCallback(() => {
    if (statusRef.current === 'running') {
      pause();
    } else {
      start();
    }
  }, [pause, start]);

  const reset = useCallback(() => {
    if (rafIdRef.current !== null) {
      cancelAnimationFrame(rafIdRef.current);
      rafIdRef.current = null;
    }
    statusRef.current = 'idle';
    accumulatedMsRef.current = 0;
    lastFrameTimeRef.current = null;
    prevPhaseMarkerRef.current = null;
    prevTickSecondRef.current = null;
    setStatus('idle');
    setElapsedSeconds(0);
  }, []);

  return {
    snapshot,
    start,
    pause,
    togglePlayPause,
    reset,
  };
}
