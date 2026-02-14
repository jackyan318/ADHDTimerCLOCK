import { useEffect } from 'react';
import { SkyBackground } from './components/SkyBackground';
import { TimerDisplay } from './components/TimerDisplay';
import { TaskList } from './components/TaskList';
import { useTimerStore } from './stores/timer';
import { useTasksStore } from './stores/tasks';
import { useSoundEffects } from './hooks/useSoundEffects';
import './App.css';

function App() {
  const { tick } = useTimerStore();
  const { loadTasks } = useTasksStore();
  useSoundEffects();

  // Load tasks on mount
  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  // Timer tick
  useEffect(() => {
    const interval = setInterval(() => {
      tick();
    }, 1000);

    return () => clearInterval(interval);
  }, [tick]);

  return (
    <div className="relative w-screen h-screen overflow-hidden">
      <SkyBackground />
      <TimerDisplay />
      <TaskList />
    </div>
  );
}

export default App;
