import { motion, AnimatePresence } from 'framer-motion';
import { Play, Plus, Trash2, Check } from 'lucide-react';
import { useTasksStore } from '../stores/tasks';
import { useTimerStore } from '../stores/timer';
import { cn } from '../lib/utils';
import { useState } from 'react';

export function TaskList() {
  const { tasks, completedTasks, isLoading, addTask, deleteTask } = useTasksStore();
  const { startTimer, status } = useTimerStore();
  const [showAddForm, setShowAddForm] = useState(false);
  const [newTaskName, setNewTaskName] = useState('');
  const [newTaskDuration, setNewTaskDuration] = useState(25);
  const [newTaskIcon, setNewTaskIcon] = useState('📝');

  const isRunning = status === 'running' || status === 'paused';

  const handleStartTask = (taskId: string) => {
    if (isRunning) return;
    const task = tasks.find((t) => t.id === taskId);
    if (task) {
      startTimer(task);
    }
  };

  const handleAddTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskName.trim()) return;

    await addTask({
      name: newTaskName.trim(),
      icon: newTaskIcon,
      focusDuration: newTaskDuration,
      category: 'custom',
    });

    setNewTaskName('');
    setNewTaskDuration(25);
    setNewTaskIcon('📝');
    setShowAddForm(false);
  };

  const handleDeleteTask = async (taskId: string) => {
    if (confirm('确定要删除这个任务吗？')) {
      await deleteTask(taskId);
    }
  };

  const icons = ['📝', '💻', '📚', '🏃', '🧘', '🎨', '🎵', '🍳', '🧹', '✍️'];

  return (
    <div className="fixed right-4 top-4 bottom-4 w-80 flex flex-col">
      {/* Task List Panel */}
      <motion.div
        initial={{ x: 300, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        className={cn(
          "flex-1 rounded-2xl overflow-hidden",
          "bg-black/30 backdrop-blur-md",
          "border border-white/10 shadow-2xl"
        )}
      >
        {/* Header */}
        <div className="p-4 border-b border-white/10">
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <span>📋</span>
            今日任务
          </h2>
        </div>

        {/* Add Task Form */}
        <AnimatePresence>
          {showAddForm && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden"
            >
              <form onSubmit={handleAddTask} className="p-4 space-y-3 bg-white/5">
                <input
                  type="text"
                  value={newTaskName}
                  onChange={(e) => setNewTaskName(e.target.value)}
                  placeholder="任务名称..."
                  className="w-full px-3 py-2 rounded-lg bg-white/10 text-white placeholder-white/50 border border-white/20 focus:outline-none focus:border-white/40"
                  autoFocus
                />

                <div className="flex gap-2">
                  <input
                    type="number"
                    value={newTaskDuration}
                    onChange={(e) => setNewTaskDuration(Number(e.target.value))}
                    min="5"
                    max="120"
                    className="flex-1 px-3 py-2 rounded-lg bg-white/10 text-white border border-white/20 focus:outline-none focus:border-white/40"
                  />
                  <span className="flex items-center text-white/60">分钟</span>
                </div>

                <div className="flex gap-2 flex-wrap">
                  {icons.map((icon) => (
                    <button
                      key={icon}
                      type="button"
                      onClick={() => setNewTaskIcon(icon)}
                      className={cn(
                        "w-10 h-10 rounded-lg text-xl transition-all",
                        newTaskIcon === icon
                          ? "bg-white/30 scale-110"
                          : "bg-white/10 hover:bg-white/20"
                      )}
                    >
                      {icon}
                    </button>
                  ))}
                </div>

                <div className="flex gap-2">
                  <button
                    type="submit"
                    className="flex-1 py-2 rounded-lg bg-green-500 hover:bg-green-600 text-white font-bold transition-colors"
                  >
                    添加
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowAddForm(false)}
                    className="flex-1 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors"
                  >
                    取消
                  </button>
                </div>
              </form>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Tasks */}
        <div className="flex-1 overflow-y-auto p-4 space-y-2">
          {isLoading ? (
            <div className="text-center text-white/60 py-8">加载中...</div>
          ) : tasks.length === 0 ? (
            <div className="text-center text-white/60 py-8">
              暂无任务，点击下方按钮添加
            </div>
          ) : (
            <AnimatePresence mode="popLayout">
              {tasks.map((task) => (
                <motion.div
                  key={task.id}
                  layout
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className={cn(
                    "p-3 rounded-xl bg-white/10 backdrop-blur-sm",
                    "border border-white/10 transition-all",
                    "hover:bg-white/15 group"
                  )}
                >
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">{task.icon}</span>

                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-white truncate">
                        {task.name}
                      </h3>
                      <p className="text-sm text-white/60">
                        {task.focusDuration} 分钟
                      </p>
                    </div>

                    {task.streak > 0 && (
                      <div className="flex items-center gap-1 px-2 py-1 rounded-full bg-orange-500/30">
                        <span>🔥</span>
                        <span className="text-sm font-bold text-orange-200">
                          {task.streak}
                        </span>
                      </div>
                    )}

                    <button
                      onClick={() => handleStartTask(task.id)}
                      disabled={isRunning}
                      className={cn(
                        "p-2 rounded-full transition-all",
                        isRunning
                          ? "bg-white/10 text-white/30 cursor-not-allowed"
                          : "bg-green-500 hover:bg-green-600 text-white"
                      )}
                      title={isRunning ? "有任务正在进行" : "开始专注"}
                    >
                      <Play size={16} fill="currentColor" />
                    </button>

                    <button
                      onClick={() => handleDeleteTask(task.id)}
                      disabled={isRunning}
                      className={cn(
                        "p-2 rounded-full transition-all opacity-0 group-hover:opacity-100",
                        isRunning
                          ? "bg-white/10 text-white/30 cursor-not-allowed"
                          : "bg-red-500/50 hover:bg-red-500 text-white"
                      )}
                      title="删除任务"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          )}
        </div>

        {/* Completed Tasks */}
        {completedTasks.length > 0 && (
          <div className="border-t border-white/10 p-4">
            <h3 className="text-sm font-semibold text-white/60 mb-2">
              已完成
            </h3>
            <div className="space-y-1">
              {completedTasks.slice(0, 3).map((task) => (
                <div
                  key={task.id}
                  className="flex items-center gap-2 text-sm text-white/60"
                >
                  <span className="text-green-400">
                    <Check size={14} />
                  </span>
                  <span className="truncate">{task.name}</span>
                  {task.streak > 0 && (
                    <span className="text-orange-400 text-xs">
                      🔥 {task.streak}
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Add Button */}
        <div className="p-4 border-t border-white/10">
          <button
            onClick={() => setShowAddForm(!showAddForm)}
            disabled={isRunning}
            className={cn(
              "w-full py-3 rounded-xl font-bold transition-all",
              "flex items-center justify-center gap-2",
              isRunning
                ? "bg-white/10 text-white/30 cursor-not-allowed"
                : "bg-white/20 hover:bg-white/30 text-white"
            )}
          >
            <Plus size={20} />
            {showAddForm ? '取消' : '添加任务'}
          </button>
        </div>
      </motion.div>
    </div>
  );
}
