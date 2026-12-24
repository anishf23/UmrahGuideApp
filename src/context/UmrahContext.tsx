import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { UMRAH_STEP_DETAILS } from '../constants/umrahData';
import { getString, setString, STORAGE_KEYS } from '../utils/storage';

export type StepStatus = 'not_started' | 'in_progress' | 'completed';

export interface StepProgress {
  status: StepStatus;
  startedAt: number | null;
  endedAt: number | null;
  /** Optional user-uploaded photo URI persisted on device. */
  customPhotoUri?: string | null;
}

export interface CompletedSetRecord {
  id: string;
  setNumber: number;
  startedAt: number;
  endedAt: number;
  durationSec: number;
}

export interface RitualCounterState {
  currentSet: number;
  currentRound: number;
  setStartedAt: number | null;
  completedSets: CompletedSetRecord[];
}

export interface UmrahHistoryRecord {
  id: string;
  hajiName?: string;
  startedAt: number;
  endedAt: number;
  durationSec: number;
  stepsCompleted: number;
  tawafSets: number;
  saiSets: number;
  stepPhotos?: Record<number, string>;
  stepsSnapshot?: Record<number, StepProgress>;
}

interface PersistedUmrahState {
  steps: Record<number, StepProgress>;
  tawaf: RitualCounterState;
  sai: RitualCounterState;
  history: UmrahHistoryRecord[];
}

const createEmptySteps = (): Record<number, StepProgress> => {
  const map: Record<number, StepProgress> = {};
  UMRAH_STEP_DETAILS.forEach(step => {
    map[step.id] = { status: 'not_started', startedAt: null, endedAt: null };
  });
  return map;
};

const createEmptyCounter = (): RitualCounterState => ({
  currentSet: 1,
  currentRound: 0,
  setStartedAt: null,
  completedSets: [],
});

const INITIAL_STATE: PersistedUmrahState = {
  steps: createEmptySteps(),
  tawaf: createEmptyCounter(),
  sai: createEmptyCounter(),
  history: [],
};

export const formatClockHHMM = (timestamp: number | null): string => {
  if (!timestamp) {
    return '-';
  }
  const d = new Date(timestamp);
  const h = d.getHours();
  const m = d.getMinutes();
  return `${h < 10 ? `0${h}` : h}:${m < 10 ? `0${m}` : m}`;
};

export const formatDuration = (durationSec: number): string => {
  const safe = Math.max(0, Math.floor(durationSec));
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  const sStr = secs < 10 ? `0${secs}` : `${secs}`;
  if (hrs > 0) {
    const mStr = mins < 10 ? `0${mins}` : `${mins}`;
    return `${hrs}h ${mStr}m`;
  }
  return `${mins}m ${sStr}s`;
};

export const formatShortDuration = (durationSec: number): string => {
  const safe = Math.max(0, Math.floor(durationSec));
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  if (hrs > 0) {
    return `${hrs}h ${mins}m`;
  }
  if (mins > 0) {
    return `${mins}m`;
  }
  return safe > 0 ? `${safe}s` : '0m';
};

const WEEKDAYS_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const WEEK_MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

export const formatHistoryDate = (timestamp: number): string => {
  const d = new Date(timestamp);
  const wd = WEEKDAYS_SHORT[d.getDay()];
  const day = d.getDate() < 10 ? `0${d.getDate()}` : `${d.getDate()}`;
  return `${wd}, ${day} ${WEEK_MONTHS[d.getMonth()]} ${d.getFullYear()}`;
};

export type RitualMode = 'tawaf' | 'sai';

interface UmrahContextValue {
  steps: Record<number, StepProgress>;
  tawaf: RitualCounterState;
  sai: RitualCounterState;
  history: UmrahHistoryRecord[];
  completedCount: number;
  progressPercent: number;
  hasStarted: boolean;
  isUmrahComplete: boolean;
  activeStepId: number;
  activeStep: StepProgress;
  startUmrah: () => number;
  startStep: (stepId: number) => void;
  completeStep: (stepId: number) => void;
  setStepPhoto: (stepId: number, uri: string | null) => void;
  finishUmrah: (hajiName?: string) => UmrahHistoryRecord;
  resetTracker: () => void;
  addRound: (mode: RitualMode) => void;
  undoRound: (mode: RitualMode) => void;
  resetSet: (mode: RitualMode) => void;
}

const UmrahContext = createContext<UmrahContextValue | undefined>(undefined);

export const UmrahProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [state, setState] = useState<PersistedUmrahState>(INITIAL_STATE);

  useEffect(() => {
    let mounted = true;
    const hydrate = async () => {
      const raw = await getString(STORAGE_KEYS.UMRAH_STATE);
      if (!mounted || !raw) {
        return;
      }
      try {
        const parsed = JSON.parse(raw) as Partial<PersistedUmrahState>;
        setState({
          steps: { ...createEmptySteps(), ...(parsed.steps ?? {}) },
          tawaf: { ...createEmptyCounter(), ...(parsed.tawaf ?? {}) },
          sai: { ...createEmptyCounter(), ...(parsed.sai ?? {}) },
          history: Array.isArray(parsed.history) ? parsed.history : [],
        });
      } catch {
        // Ignore corrupted persisted JSON
      }
    };
    hydrate();
    return () => {
      mounted = false;
    };
  }, []);

  const persist = useCallback((next: PersistedUmrahState) => {
    setString(STORAGE_KEYS.UMRAH_STATE, JSON.stringify(next));
  }, []);

  const updateState = useCallback(
    (updater: (prev: PersistedUmrahState) => PersistedUmrahState) => {
      setState(prev => {
        const next = updater(prev);
        persist(next);
        return next;
      });
    },
    [persist],
  );

  const startStep = useCallback(
    (stepId: number) => {
      updateState(prev => {
        const existing = prev.steps[stepId] ?? {
          status: 'not_started',
          startedAt: null,
          endedAt: null,
        };
        if (existing.status === 'in_progress') {
          return prev;
        }
        return {
          ...prev,
          steps: {
            ...prev.steps,
            [stepId]: {
              ...existing,
              status: 'in_progress',
              startedAt: existing.startedAt ?? Date.now(),
              endedAt: null,
            },
          },
        };
      });
    },
    [updateState],
  );

  const startUmrah = useCallback((): number => {
    const now = Date.now();
    updateState(prev => {
      const prevComplete = prev.steps[9]?.status === 'completed';
      const baseSteps = prevComplete ? createEmptySteps() : prev.steps;
      const existingFirst = baseSteps[1];
      return {
        ...prev,
        steps: {
          ...baseSteps,
          1: {
            status: 'in_progress',
            startedAt: existingFirst?.startedAt ?? now,
            endedAt: null,
          },
        },
        tawaf: prevComplete ? createEmptyCounter() : prev.tawaf,
        sai: prevComplete ? createEmptyCounter() : prev.sai,
      };
    });
    return 1;
  }, [updateState]);

  const completeStep = useCallback(
    (stepId: number) => {
      const now = Date.now();
      updateState(prev => {
        const existing = prev.steps[stepId];
        return {
          ...prev,
          steps: {
            ...prev.steps,
            [stepId]: {
              ...existing,
              status: 'completed',
              startedAt: existing?.startedAt ?? now,
              endedAt: now,
            },
          },
        };
      });
    },
    [updateState],
  );

  const setStepPhoto = useCallback(
    (stepId: number, uri: string | null) => {
      updateState(prev => {
        const existing = prev.steps[stepId] ?? {
          status: 'not_started' as StepStatus,
          startedAt: null,
          endedAt: null,
        };
        return {
          ...prev,
          steps: {
            ...prev.steps,
            [stepId]: {
              ...existing,
              customPhotoUri: uri,
            },
          },
        };
      });
    },
    [updateState],
  );

  const finishUmrah = useCallback(
    (hajiName?: string): UmrahHistoryRecord => {
      const now = Date.now();
      const cleanedName = hajiName?.trim() || undefined;
      let createdRecord: UmrahHistoryRecord = {
        id: String(now),
        hajiName: cleanedName,
        startedAt: now,
        endedAt: now,
        durationSec: 0,
        stepsCompleted: 9,
        tawafSets: 0,
        saiSets: 0,
      };

      updateState(prev => {
        const nextSteps: Record<number, StepProgress> = {
          ...prev.steps,
          9: {
            ...prev.steps[9],
            status: 'completed',
            startedAt: prev.steps[9]?.startedAt ?? now,
            endedAt: now,
          },
        };
        const startedCandidates = Object.values(nextSteps)
          .map(s => s.startedAt)
          .filter((v): v is number => v !== null);
        const sessionStart =
          startedCandidates.length > 0 ? Math.min(...startedCandidates) : now;
        const doneCount = Object.values(nextSteps).filter(
          s => s.status === 'completed',
        ).length;

        const stepPhotos: Record<number, string> = {};
        Object.entries(nextSteps).forEach(([idKey, prog]) => {
          if (prog.customPhotoUri) {
            stepPhotos[Number(idKey)] = prog.customPhotoUri;
          }
        });

        createdRecord = {
          id: String(now),
          hajiName: cleanedName,
          startedAt: sessionStart,
          endedAt: now,
          durationSec: Math.max(0, Math.floor((now - sessionStart) / 1000)),
          stepsCompleted: doneCount,
          tawafSets: prev.tawaf.completedSets.length,
          saiSets: prev.sai.completedSets.length,
          stepPhotos,
          stepsSnapshot: { ...nextSteps },
        };

        return {
          ...prev,
          steps: nextSteps,
          history: [createdRecord, ...prev.history],
        };
      });

      return createdRecord;
    },
    [updateState],
  );

  const resetTracker = useCallback(() => {
    updateState(prev => ({
      ...prev,
      steps: createEmptySteps(),
      tawaf: createEmptyCounter(),
      sai: createEmptyCounter(),
    }));
  }, [updateState]);

  const addRound = useCallback(
    (mode: RitualMode) => {
      const now = Date.now();
      updateState(prev => {
        const current = prev[mode];
        const startedAt = current.setStartedAt ?? now;
        const nextRound = current.currentRound + 1;

        if (nextRound >= 7) {
          const completedSet: CompletedSetRecord = {
            id: `${mode}-${current.currentSet}-${now}`,
            setNumber: current.currentSet,
            startedAt,
            endedAt: now,
            durationSec: Math.max(0, Math.floor((now - startedAt) / 1000)),
          };
          return {
            ...prev,
            [mode]: {
              currentSet: current.currentSet + 1,
              currentRound: 0,
              setStartedAt: null,
              completedSets: [completedSet, ...current.completedSets],
            },
          };
        }

        return {
          ...prev,
          [mode]: {
            ...current,
            currentRound: nextRound,
            setStartedAt: startedAt,
          },
        };
      });
    },
    [updateState],
  );

  const undoRound = useCallback(
    (mode: RitualMode) => {
      updateState(prev => {
        const current = prev[mode];
        if (current.currentRound <= 0) {
          return prev;
        }
        const nextRound = current.currentRound - 1;
        return {
          ...prev,
          [mode]: {
            ...current,
            currentRound: nextRound,
            setStartedAt: nextRound === 0 ? null : current.setStartedAt,
          },
        };
      });
    },
    [updateState],
  );

  const resetSet = useCallback(
    (mode: RitualMode) => {
      updateState(prev => ({
        ...prev,
        [mode]: {
          ...prev[mode],
          currentRound: 0,
          setStartedAt: null,
        },
      }));
    },
    [updateState],
  );

  const derived = useMemo(() => {
    const entries = UMRAH_STEP_DETAILS.map(s => ({
      id: s.id,
      progress: state.steps[s.id] ?? {
        status: 'not_started' as StepStatus,
        startedAt: null,
        endedAt: null,
      },
    }));
    const completedCount = entries.filter(
      e => e.progress.status === 'completed',
    ).length;
    const hasStarted = entries.some(e => e.progress.status !== 'not_started');
    const isUmrahComplete = state.steps[9]?.status === 'completed';
    const inProgress = entries.find(e => e.progress.status === 'in_progress');
    const firstNotDone = entries.find(e => e.progress.status !== 'completed');
    const activeStepId = inProgress?.id ?? firstNotDone?.id ?? 9;
    const activeStep = state.steps[activeStepId] ?? {
      status: 'not_started' as StepStatus,
      startedAt: null,
      endedAt: null,
    };
    const progressPercent = Math.round(
      (completedCount / UMRAH_STEP_DETAILS.length) * 100,
    );

    return {
      completedCount,
      progressPercent,
      hasStarted,
      isUmrahComplete,
      activeStepId,
      activeStep,
    };
  }, [state.steps]);

  const value = useMemo<UmrahContextValue>(
    () => ({
      steps: state.steps,
      tawaf: state.tawaf,
      sai: state.sai,
      history: state.history,
      ...derived,
      startUmrah,
      startStep,
      completeStep,
      setStepPhoto,
      finishUmrah,
      resetTracker,
      addRound,
      undoRound,
      resetSet,
    }),
    [
      state.steps,
      state.tawaf,
      state.sai,
      state.history,
      derived,
      startUmrah,
      startStep,
      completeStep,
      setStepPhoto,
      finishUmrah,
      resetTracker,
      addRound,
      undoRound,
      resetSet,
    ],
  );

  return (
    <UmrahContext.Provider value={value}>{children}</UmrahContext.Provider>
  );
};

export const useUmrah = (): UmrahContextValue => {
  const ctx = useContext(UmrahContext);
  if (!ctx) {
    throw new Error('useUmrah must be used within an UmrahProvider');
  }
  return ctx;
};
