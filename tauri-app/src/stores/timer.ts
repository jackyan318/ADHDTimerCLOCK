import { create } from 'zustand';
import { TimerState, Task } from '../types';

interface TimerStore extends TimerState {
  // Actions
  startTimer: (task: Task) => void;
  pauseTimer: () => void;
  resumeTimer: () => void;
  completeTimer: () => void;
  abandonTimer: () => void;
  resetTimer: () => void;
  tick: () => void;
  setTotalSeconds: (seconds: number) => void;
  getCurrentTask: () => Task | null;
}

const initialState: TimerState = {
  status: 'idle',
  currentTaskId: null,
  elapsedSeconds: 0,
  totalSeconds: 25 * 60, // Default 25 minutes
  startedAt: null,
  pausedAt: null,
  completedAt: null,
};

// In-memory task cache for the currently running task
let currentTaskCache: Task | null = null;

export const useTimerStore = create<TimerStore>((set, get) => ({
  ...initialState,

  startTimer: (task: Task) => {
    currentTaskCache = task;
    const now = new Date().toISOString();
    set({
      status: 'running',
      currentTaskId: task.id,
      elapsedSeconds: 0,
      totalSeconds: task.focusDuration * 60,
      startedAt: now,
      pausedAt: null,
      completedAt: null,
    });
  },

  pauseTimer: () => {
    set({
      status: 'paused',
      pausedAt: new Date().toISOString(),
    });
  },

  resumeTimer: () => {
    set({
      status: 'running',
      pausedAt: null,
    });
  },

  completeTimer: () => {
    const now = new Date().toISOString();
    set({
      status: 'completed',
      completedAt: now,
    });
    // Clear cache after a delay
    setTimeout(() => {
      currentTaskCache = null;
    }, 1000);
  },

  abandonTimer: () => {
    set({
      status: 'abandoned',
    });
    currentTaskCache = null;
  },

  resetTimer: () => {
    currentTaskCache = null;
    set({
      ...initialState,
    });
  },

  tick: () => {
    const state = get();
    if (state.status === 'running') {
      const newElapsed = state.elapsedSeconds + 1;
      const newStatus = newElapsed >= state.totalSeconds ? 'completed' : 'running';

      set({
        elapsedSeconds: newElapsed,
        status: newStatus,
      });

      if (newStatus === 'completed') {
        get().completeTimer();
      }
    }
  },

  setTotalSeconds: (seconds: number) => {
    set({ totalSeconds: seconds });
  },

  getCurrentTask: () => currentTaskCache,
}));
