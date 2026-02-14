// Core types for the ADHD Timer Clock application

export type TimerStatus = 'idle' | 'running' | 'paused' | 'completed' | 'abandoned';

export interface Task {
  id: string;
  name: string;
  icon: string;
  focusDuration: number; // in minutes
  streak: number;
  lastCompletedAt?: string;
  createdAt: string;
  category?: string;
  completed?: boolean;
}

export interface TimerState {
  status: TimerStatus;
  currentTaskId: string | null;
  elapsedSeconds: number;
  totalSeconds: number;
  startedAt: string | null;
  pausedAt: string | null;
  completedAt: string | null;
}

export interface SkyColors {
  dawn: string[];
  day: string[];
  dusk: string[];
  night: string[];
}

export interface TimeOfDay {
  period: 'dawn' | 'day' | 'dusk' | 'night';
  progress: number; // 0-1 within the period
  celestialY: number; // Sun/moon Y position (0-1)
  celestialX: number; // Sun/moon X position (0-1)
}
