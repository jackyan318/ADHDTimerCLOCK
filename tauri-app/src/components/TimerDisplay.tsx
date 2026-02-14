import { motion, AnimatePresence } from 'framer-motion';
import { Play, Pause, RotateCcw, X, Check } from 'lucide-react';
import { useTimerStore } from '../stores/timer';
import { useTasksStore } from '../stores/tasks';
import { formatTime, formatProgress } from '../utils/timeFormat';
import { cn } from '../lib/utils';

export function TimerDisplay() {
  const {
    status,
    elapsedSeconds,
    totalSeconds,
    pauseTimer,
    resumeTimer,
    completeTimer,
    abandonTimer,
    getCurrentTask,
  } = useTimerStore();

  const { completeTask, incrementStreak } = useTasksStore();

  const currentTask = getCurrentTask();
  const progress = totalSeconds > 0 ? (elapsedSeconds / totalSeconds) * 100 : 0;

  const handleComplete = async () => {
    if (currentTask) {
      completeTimer();
      await completeTask(currentTask.id);
      await incrementStreak(currentTask.id);
    }
  };

  const handleAbandon = () => {
    abandonTimer();
    const task = getCurrentTask();
    if (task) {
      // Reset streak for abandoned task
      const { resetStreak } = useTasksStore.getState();
      resetStreak(task.id);
    }
  };

  const isRunning = status === 'running';
  const isPaused = status === 'paused';
  const isCompleted = status === 'completed';
  const isIdle = status === 'idle';

  return (
    <div className="flex flex-col items-center justify-center min-h-screen px-4">
      <AnimatePresence mode="wait">
        {isIdle && !currentTask && (
          <motion.div
            key="idle"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="text-center"
          >
            <h1 className="text-4xl md:text-6xl font-bold text-white mb-4 drop-shadow-lg">
              ADHD 定时器
            </h1>
            <p className="text-xl text-white/80 mb-8 drop-shadow">
              选择一个任务开始专注
            </p>
          </motion.div>
        )}

        {(isRunning || isPaused || isCompleted) && currentTask && (
          <motion.div
            key="timer"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="text-center w-full max-w-md"
          >
            {/* Task name with icon */}
            <motion.div
              className="mb-8"
              animate={{ scale: isRunning ? [1, 1.05, 1] : 1 }}
              transition={{ duration: 2, repeat: isRunning ? Infinity : 0 }}
            >
              <span className="text-6xl md:text-7xl drop-shadow-lg">
                {currentTask.icon}
              </span>
              <h2 className="text-3xl md:text-4xl font-bold text-white mt-4 drop-shadow-lg">
                {currentTask.name}
              </h2>
              {currentTask.streak > 0 && (
                <div className="mt-2 inline-flex items-center gap-2 px-4 py-1 rounded-full bg-orange-500/80 backdrop-blur-sm">
                  <span className="text-xl">🔥</span>
                  <span className="text-white font-bold">{currentTask.streak} 天</span>
                </div>
              )}
            </motion.div>

            {/* Timer display */}
            <div className="mb-8">
              <motion.div
                className="text-6xl md:text-8xl font-bold text-white drop-shadow-lg"
                animate={isCompleted ? { scale: [1, 1.1, 1] } : {}}
                transition={{ duration: 0.5, repeat: isCompleted ? Infinity : 0 }}
              >
                {formatTime(elapsedSeconds)}
              </motion.div>
              <div className="text-xl text-white/80 mt-2 drop-shadow">
                {formatProgress(elapsedSeconds, totalSeconds)}
              </div>

              {/* Progress bar */}
              <div className="mt-4 h-3 bg-white/20 rounded-full overflow-hidden backdrop-blur-sm">
                <motion.div
                  className="h-full bg-gradient-to-r from-orange-400 to-orange-600 rounded-full"
                  initial={{ width: 0 }}
                  animate={{ width: `${progress}%` }}
                  transition={{ duration: 0.5 }}
                />
              </div>
            </div>

            {/* Status message */}
            <AnimatePresence>
              {isCompleted && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="mb-6 text-2xl font-bold text-green-300 drop-shadow-lg"
                >
                  🎉 太棒了！任务完成！
                </motion.div>
              )}

              {isPaused && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="mb-6 text-xl text-yellow-200 drop-shadow"
                >
                  ⏸️ 已暂停
                </motion.div>
              )}
            </AnimatePresence>

            {/* Control buttons */}
            <div className="flex gap-4 justify-center">
              <AnimatePresence mode="wait">
                {(isRunning || isPaused) && !isCompleted && (
                  <>
                    {isRunning ? (
                      <motion.button
                        key="pause"
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        exit={{ scale: 0 }}
                        onClick={pauseTimer}
                        className={cn(
                          "flex items-center gap-2 px-8 py-4 rounded-full",
                          "bg-yellow-500 hover:bg-yellow-600 text-white",
                          "font-bold text-lg shadow-lg",
                          "transition-colors"
                        )}
                      >
                        <Pause size={24} />
                        暂停
                      </motion.button>
                    ) : (
                      <motion.button
                        key="resume"
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        exit={{ scale: 0 }}
                        onClick={resumeTimer}
                        className={cn(
                          "flex items-center gap-2 px-8 py-4 rounded-full",
                          "bg-green-500 hover:bg-green-600 text-white",
                          "font-bold text-lg shadow-lg",
                          "transition-colors"
                        )}
                      >
                        <Play size={24} fill="currentColor" />
                        继续
                      </motion.button>
                    )}

                    <motion.button
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      exit={{ scale: 0 }}
                      onClick={handleComplete}
                      className={cn(
                        "flex items-center gap-2 px-8 py-4 rounded-full",
                        "bg-green-600 hover:bg-green-700 text-white",
                        "font-bold text-lg shadow-lg",
                        "transition-colors"
                      )}
                    >
                      <Check size={24} />
                      完成
                    </motion.button>

                    <motion.button
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      exit={{ scale: 0 }}
                      onClick={handleAbandon}
                      className={cn(
                        "flex items-center gap-2 px-6 py-4 rounded-full",
                        "bg-red-500/80 hover:bg-red-600/80 text-white",
                        "font-bold text-lg shadow-lg",
                        "transition-colors"
                      )}
                    >
                      <X size={24} />
                      放弃
                    </motion.button>
                  </>
                )}

                {isCompleted && (
                  <motion.button
                    key="newTask"
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    exit={{ scale: 0 }}
                    onClick={() => useTimerStore.getState().resetTimer()}
                    className={cn(
                      "flex items-center gap-2 px-8 py-4 rounded-full",
                      "bg-blue-500 hover:bg-blue-600 text-white",
                      "font-bold text-lg shadow-lg",
                      "transition-colors"
                    )}
                  >
                    <RotateCcw size={24} />
                    新任务
                  </motion.button>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
