import React, { useState } from 'react';
import { useTracker, getTodayDateString, isTaskScheduled } from '../context/TrackerContext';
import type { Task } from '../types';
import { 
  Trash2, 
  CheckCircle2, 
  Circle,
  GraduationCap,
  Dumbbell,
  Sparkles,
  Smile,
  Calendar,
  Clock,
  ListTodo
} from 'lucide-react';

export const Activities: React.FC = () => {
  const { state, dispatch } = useTracker();
  const [activeTab, setActiveTab] = useState<'all' | 'learning' | 'fitness' | 'grooming' | 'other'>('all');
  
  // Form State
  const [taskName, setTaskName] = useState('');
  const [category, setCategory] = useState<'learning' | 'fitness' | 'grooming' | 'other'>('learning');
  const [duration, setDuration] = useState<number>(30);
  const [frequencyType, setFrequencyType] = useState<'daily' | 'weekly' | 'custom'>('daily');
  const [customDays, setCustomDays] = useState<number[]>([1, 3, 5]); // Default Mon/Wed/Fri
  const [formError, setFormError] = useState('');

  const todayStr = getTodayDateString();

  // Filtered tasks
  const filteredTasks = state.tasks.filter(task => {
    if (activeTab === 'all') return true;
    return task.category === activeTab;
  });

  const getCompletedDays = (taskId: string): number => {
    return Object.values(state.dayEntries).filter(entry => entry.completions?.[taskId] === true).length;
  };

  const getTaskTargetDays = (task: Task, limitDays = 90): number => {
    const start = new Date(state.startDate);
    let count = 0;
    for (let i = 0; i < limitDays; i++) {
      const checkDate = new Date(start);
      checkDate.setDate(start.getDate() + i);
      const dateStr = checkDate.toISOString().split('T')[0];
      if (isTaskScheduled(task, dateStr)) {
        count++;
      }
    }
    return count;
  };

  const getFrequencyLabel = (task: Task): string => {
    if (task.frequency === 'daily') return 'Daily';
    if (task.frequency === 'weekly') return 'Saturdays';
    if (Array.isArray(task.frequency)) {
      const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
      return task.frequency.map(d => dayNames[d]).join(', ');
    }
    return 'Custom';
  };

  const handleToggleToday = (taskId: string) => {
    dispatch({
      type: 'TOGGLE_TASK_COMPLETION',
      payload: { date: todayStr, taskId }
    });
  };

  const handleDeleteTask = (taskId: string) => {
    if (window.confirm('Are you sure you want to delete this task? All history for this task will be removed.')) {
      dispatch({ type: 'DELETE_TASK', payload: taskId });
    }
  };

  const handleDaySelect = (dayIndex: number) => {
    if (customDays.includes(dayIndex)) {
      setCustomDays(customDays.filter(d => d !== dayIndex));
    } else {
      setCustomDays([...customDays, dayIndex].sort());
    }
  };

  const handleAddTaskSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!taskName.trim()) {
      setFormError('Task name is required');
      return;
    }

    let frequency: Task['frequency'] = 'daily';
    if (frequencyType === 'weekly') {
      frequency = [6]; // Saturday
    } else if (frequencyType === 'custom') {
      if (customDays.length === 0) {
        setFormError('Select at least one day for custom frequency');
        return;
      }
      frequency = customDays;
    }

    const newTask: Task = {
      id: `task-${Date.now()}`,
      name: taskName.trim(),
      category,
      targetDuration: duration,
      frequency,
      isDefault: false
    };

    dispatch({ type: 'ADD_TASK', payload: newTask });
    
    // Reset Form
    setTaskName('');
    setCategory('learning');
    setDuration(30);
    setFrequencyType('daily');
    setCustomDays([1, 3, 5]);
    setFormError('');
  };

  const getCategoryColor = (cat: string) => {
    switch(cat) {
      case 'learning': return 'bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 border-cyan-500/20';
      case 'fitness': return 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20';
      case 'grooming': return 'bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20';
      default: return 'bg-zinc-500/10 text-zinc-600 dark:text-zinc-400 border-zinc-500/20';
    }
  };

  const getCategoryIcon = (cat: string) => {
    switch(cat) {
      case 'learning': return <GraduationCap size={14} />;
      case 'fitness': return <Dumbbell size={14} />;
      case 'grooming': return <Sparkles size={14} />;
      default: return <Smile size={14} />;
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="font-heading font-extrabold text-3xl md:text-4xl text-zinc-900 dark:text-white tracking-tight">
          Activities & Goals
        </h1>
        <p className="text-zinc-500 dark:text-zinc-400 mt-1">
          Define your routines, track consistency, and review your completion ratios.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        {/* Left 2 Cols: Task List */}
        <div className="lg:col-span-2 space-y-6">
          {/* Tabs */}
          <div className="flex overflow-x-auto pb-1 gap-2 border-b border-zinc-200 dark:border-zinc-900 scrollbar-thin">
            {(['all', 'learning', 'fitness', 'grooming', 'other'] as const).map(tab => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-4 py-2 text-xs font-bold rounded-xl border transition-all cursor-pointer whitespace-nowrap ${
                  activeTab === tab
                    ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-600 dark:text-emerald-400'
                    : 'border-transparent text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200'
                }`}
              >
                {tab.toUpperCase()}
              </button>
            ))}
          </div>

          {/* Tasks Cards */}
          <div className="space-y-4">
            {filteredTasks.length === 0 ? (
              <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-12 text-center text-zinc-400">
                <ListTodo size={40} className="mx-auto mb-3 opacity-40 text-emerald-500" />
                <h3 className="font-bold text-lg text-zinc-700 dark:text-zinc-300">No tasks in this category</h3>
                <p className="text-sm mt-1">Use the creator on the right to start tracking new tasks.</p>
              </div>
            ) : (
              filteredTasks.map(task => {
                const completionsCount = getCompletedDays(task.id);
                const targetDays = getTaskTargetDays(task, 90);
                const completionPercentage = targetDays > 0 ? (completionsCount / targetDays) * 100 : 0;
                
                const isScheduledToday = isTaskScheduled(task, todayStr);
                const isCompletedToday = !!(state.dayEntries[todayStr]?.completions?.[task.id]);

                return (
                  <div 
                    key={task.id}
                    className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-850 rounded-3xl p-6 shadow-sm flex flex-col justify-between gap-4 relative group"
                  >
                    {/* Top Row: Name, Badges, Delete */}
                    <div className="flex items-start justify-between gap-4">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase border ${getCategoryColor(task.category)}`}>
                            {getCategoryIcon(task.category)}
                            {task.category}
                          </span>
                          <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-zinc-400 dark:text-zinc-500 bg-zinc-50 dark:bg-zinc-800 px-2 py-0.5 rounded-lg border border-zinc-200/50 dark:border-zinc-800">
                            <Calendar size={10} />
                            {getFrequencyLabel(task)}
                          </span>
                          {task.targetDuration > 0 && (
                            <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-zinc-400 dark:text-zinc-500 bg-zinc-50 dark:bg-zinc-800 px-2 py-0.5 rounded-lg border border-zinc-200/50 dark:border-zinc-800">
                              <Clock size={10} />
                              {task.targetDuration} min
                            </span>
                          )}
                        </div>
                        <h3 className="font-heading font-extrabold text-base md:text-lg text-zinc-800 dark:text-zinc-100 mt-2">
                          {task.name}
                        </h3>
                      </div>

                      {/* Deletion / Toggle checkbox for today */}
                      <div className="flex items-center gap-2">
                        {isScheduledToday && (
                          <button 
                            onClick={() => handleToggleToday(task.id)}
                            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border text-[11px] font-bold transition-all cursor-pointer ${
                              isCompletedToday 
                                ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-600 dark:text-emerald-400' 
                                : 'border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-800 text-zinc-600 dark:text-zinc-400'
                            }`}
                          >
                            {isCompletedToday ? (
                              <>
                                <CheckCircle2 size={13} className="text-emerald-500" />
                                Done Today
                              </>
                            ) : (
                              <>
                                <Circle size={13} />
                                Do Today
                              </>
                            )}
                          </button>
                        )}
                        {!task.isDefault && (
                          <button
                            onClick={() => handleDeleteTask(task.id)}
                            className="p-2 text-zinc-400 hover:text-red-500 rounded-xl hover:bg-red-500/5 transition-colors cursor-pointer"
                            title="Delete custom task"
                          >
                            <Trash2 size={15} />
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Progress details */}
                    <div className="space-y-1.5">
                      <div className="flex justify-between text-xs font-bold">
                        <span className="text-zinc-400 dark:text-zinc-500">Progress (Entire 90 Days)</span>
                        <span className="text-zinc-700 dark:text-zinc-300">
                          {completionsCount} <span className="text-zinc-400">/ {targetDays} days ({completionPercentage.toFixed(0)}%)</span>
                        </span>
                      </div>
                      <div className="w-full bg-zinc-100 dark:bg-zinc-800 h-2 rounded-full overflow-hidden">
                        <div 
                          className="bg-emerald-500 h-full rounded-full transition-all duration-300"
                          style={{ width: `${completionPercentage}%` }}
                        />
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Right 1 Col: Creator Form */}
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 md:p-8 shadow-sm space-y-6 sticky top-24">
          <div>
            <h2 className="font-heading font-extrabold text-xl text-zinc-900 dark:text-white">
              Add New Routine
            </h2>
            <p className="text-zinc-500 dark:text-zinc-400 text-xs mt-0.5">
              Personalize your tracker with custom summer targets.
            </p>
          </div>

          <form onSubmit={handleAddTaskSubmit} className="space-y-4">
            {formError && (
              <div className="p-3 text-xs rounded-xl bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400 font-semibold">
                {formError}
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider mb-1.5">Routine Name</label>
              <input 
                type="text" 
                value={taskName}
                onChange={(e) => setTaskName(e.target.value)}
                placeholder="e.g. Read 15 pages"
                className="w-full px-4 py-2.5 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-sm text-zinc-800 dark:text-zinc-100"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider mb-1.5">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as any)}
                className="w-full px-4 py-2.5 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-sm text-zinc-800 dark:text-zinc-100 cursor-pointer"
              >
                <option value="learning">Learning</option>
                <option value="fitness">Fitness</option>
                <option value="grooming">Grooming</option>
                <option value="other">Other</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider mb-1.5">Target Duration (minutes)</label>
              <input 
                type="number" 
                value={duration}
                min={0}
                onChange={(e) => setDuration(Math.max(0, parseInt(e.target.value) || 0))}
                className="w-full px-4 py-2.5 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-sm text-zinc-800 dark:text-zinc-100"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider mb-1.5">Frequency</label>
              <div className="grid grid-cols-3 gap-2">
                {(['daily', 'weekly', 'custom'] as const).map((type) => (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setFrequencyType(type)}
                    className={`py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                      frequencyType === type
                        ? 'bg-emerald-500/10 border-emerald-500 text-emerald-600 dark:text-emerald-400'
                        : 'border-zinc-200 dark:border-zinc-800 bg-transparent text-zinc-600 dark:text-zinc-400 hover:bg-zinc-50 dark:hover:bg-zinc-800/40'
                    }`}
                  >
                    {type.toUpperCase()}
                  </button>
                ))}
              </div>
            </div>

            {frequencyType === 'custom' && (
              <div>
                <label className="block text-xs font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider mb-1.5">Repeat on</label>
                <div className="flex justify-between gap-1.5">
                  {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((day, idx) => {
                    const selected = customDays.includes(idx);
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => handleDaySelect(idx)}
                        className={`w-9 h-9 rounded-full text-xs font-bold border transition-all cursor-pointer ${
                          selected
                            ? 'bg-emerald-500 text-white border-emerald-500 shadow-sm shadow-emerald-500/20'
                            : 'border-zinc-200 dark:border-zinc-800 bg-transparent text-zinc-500 dark:text-zinc-500 hover:bg-zinc-50 dark:hover:bg-zinc-800'
                        }`}
                      >
                        {day}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <button
              type="submit"
              className="w-full mt-2 py-3 rounded-2xl bg-emerald-500 hover:bg-emerald-600 dark:bg-emerald-400 dark:hover:bg-emerald-505 dark:text-zinc-950 text-white font-semibold text-sm transition-all cursor-pointer shadow-md shadow-emerald-500/10"
            >
              Add Routine
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
