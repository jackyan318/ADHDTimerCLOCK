import { create } from 'zustand';
import { Task } from '../types';
import { invoke } from '@tauri-apps/api/core';

interface TasksStore {
  tasks: Task[];
  completedTasks: Task[];
  isLoading: boolean;
  error: string | null;

  // Actions
  loadTasks: () => Promise<void>;
  addTask: (task: Omit<Task, 'id' | 'createdAt' | 'streak'>) => Promise<void>;
  updateTask: (id: string, updates: Partial<Task>) => Promise<void>;
  deleteTask: (id: string) => Promise<void>;
  completeTask: (id: string) => Promise<void>;
  incrementStreak: (id: string) => Promise<void>;
  resetStreak: (id: string) => Promise<void>;
}

// Default tasks for new users
const defaultTasks: Omit<Task, 'id' | 'createdAt'>[] = [
  {
    name: '写代码',
    icon: '💻',
    focusDuration: 25,
    streak: 0,
    category: 'work',
  },
  {
    name: '阅读',
    icon: '📚',
    focusDuration: 30,
    streak: 0,
    category: 'personal',
  },
  {
    name: '运动',
    icon: '🏃',
    focusDuration: 20,
    streak: 0,
    category: 'health',
  },
  {
    name: '冥想',
    icon: '🧘',
    focusDuration: 15,
    streak: 0,
    category: 'health',
  },
];

export const useTasksStore = create<TasksStore>((set, get) => ({
  tasks: [],
  completedTasks: [],
  isLoading: false,
  error: null,

  loadTasks: async () => {
    set({ isLoading: true, error: null });
    try {
      // Try to load from Rust backend
      const storedTasks = await invoke<Task[]>('get_tasks').catch(() => []);
      const storedCompletedTasks = await invoke<Task[]>('get_completed_tasks').catch(() => []);

      if (storedTasks.length === 0 && storedCompletedTasks.length === 0) {
        // Initialize with default tasks
        const now = new Date().toISOString();
        const tasks = defaultTasks.map((task) => ({
          ...task,
          id: `task-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
          createdAt: now,
        }));
        set({ tasks, completedTasks: storedCompletedTasks });

        // Save defaults to storage
        try {
          await invoke('save_tasks', { tasks });
        } catch (e) {
          // If Rust backend is not available, use localStorage
          localStorage.setItem('adhd-timer-tasks', JSON.stringify(tasks));
        }
      } else {
        set({ tasks: storedTasks, completedTasks: storedCompletedTasks });
      }
    } catch (error) {
      // Fallback to localStorage
      try {
        const localTasks = localStorage.getItem('adhd-timer-tasks');
        const localCompletedTasks = localStorage.getItem('adhd-timer-completed-tasks');
        const tasks = localTasks ? JSON.parse(localTasks) : [];
        const completedTasks = localCompletedTasks ? JSON.parse(localCompletedTasks) : [];
        set({ tasks, completedTasks });
      } catch (e) {
        console.error('Failed to load tasks:', e);
        set({ error: 'Failed to load tasks' });
      }
    } finally {
      set({ isLoading: false });
    }
  },

  addTask: async (taskData) => {
    const newTask: Task = {
      ...taskData,
      id: `task-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      createdAt: new Date().toISOString(),
      streak: 0,
    };

    const tasks = [...get().tasks, newTask];
    set({ tasks });

    try {
      await invoke('save_tasks', { tasks });
    } catch (e) {
      localStorage.setItem('adhd-timer-tasks', JSON.stringify(tasks));
    }
  },

  updateTask: async (id, updates) => {
    const tasks = get().tasks.map((task) =>
      task.id === id ? { ...task, ...updates } : task
    );
    set({ tasks });

    try {
      await invoke('save_tasks', { tasks });
    } catch (e) {
      localStorage.setItem('adhd-timer-tasks', JSON.stringify(tasks));
    }
  },

  deleteTask: async (id) => {
    const tasks = get().tasks.filter((task) => task.id !== id);
    set({ tasks });

    try {
      await invoke('save_tasks', { tasks });
    } catch (e) {
      localStorage.setItem('adhd-timer-tasks', JSON.stringify(tasks));
    }
  },

  completeTask: async (id) => {
    const task = get().tasks.find((t) => t.id === id);
    if (!task) return;

    const completedTask: Task = {
      ...task,
      completed: true,
      lastCompletedAt: new Date().toISOString(),
    };

    const completedTasks = [completedTask, ...get().completedTasks];
    const tasks = get().tasks.filter((t) => t.id !== id);

    set({ tasks, completedTasks });

    try {
      await invoke('save_tasks', { tasks });
      await invoke('save_completed_tasks', { completedTasks });
    } catch (e) {
      localStorage.setItem('adhd-timer-tasks', JSON.stringify(tasks));
      localStorage.setItem('adhd-timer-completed-tasks', JSON.stringify(completedTasks));
    }
  },

  incrementStreak: async (id) => {
    const task = get().tasks.find((t) => t.id === id);
    if (!task) return;

    const updatedTask = { ...task, streak: task.streak + 1 };
    const tasks = get().tasks.map((t) => (t.id === id ? updatedTask : t));
    set({ tasks });

    try {
      await invoke('save_tasks', { tasks });
    } catch (e) {
      localStorage.setItem('adhd-timer-tasks', JSON.stringify(tasks));
    }
  },

  resetStreak: async (id) => {
    const task = get().tasks.find((t) => t.id === id);
    if (!task) return;

    const updatedTask = { ...task, streak: 0 };
    const tasks = get().tasks.map((t) => (t.id === id ? updatedTask : t));
    set({ tasks });

    try {
      await invoke('save_tasks', { tasks });
    } catch (e) {
      localStorage.setItem('adhd-timer-tasks', JSON.stringify(tasks));
    }
  },
}));
