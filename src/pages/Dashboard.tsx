import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTracker, getTodayDateString, isTaskScheduled, calculateStreaks } from '../context/TrackerContext';
import type { Task } from '../types';
import { 
  CheckCircle2, 
  Circle, 
  Flame, 
  Plus, 
  Sparkles, 
  TrendingUp, 
  Award,
  Calendar,
  Dumbbell,
  GraduationCap,
  Smile,
  X
} from 'lucide-react';

const MOTIVATIONAL_QUOTES = [
  "Consistency is the compound interest of self-improvement. Build your fortune daily.",
  "The summer is yours to conquer. Every repetition, every page, every line of code builds the future you.",
  "You do not rise to the level of your goals. You fall to the level of your systems.",
  "Discipline is choosing between what you want now and what you want most.",
  "A year from now you may wish you had started today. Make today count.",
  "Your body can stand almost anything. It's your mind that you have to convince.",
  "Progress, not perfection. Today is another opportunity to grow stronger.",
  "Great things are done by a series of small things brought together.",
  "Focus on the process, and the results will take care of themselves.",
  "Do not let what you cannot do interfere with what you can do.",
  "The secret of your future is hidden in your daily routine.",
  "It does not matter how slowly you go as long as you do not stop."
];

export const Dashboard: React.FC = () => {
  const { state, dispatch, getWorkoutForDate, getWorkoutDayNumber } = useTracker();
  const [showQuickAdd, setShowQuickAdd] = useState(false);
  
  // Quick-Add form state
  const [taskName, setTaskName] = useState('');
  const [category, setCategory] = useState<'learning' | 'fitness' | 'grooming' | 'other'>('learning');
  const [duration, setDuration] = useState<number>(30);
  const [frequencyType, setFrequencyType] = useState<'daily' | 'weekly' | 'custom'>('daily');
  const [customDays, setCustomDays] = useState<number[]>([1, 3, 5]); // Default Mon/Wed/Fri
  const [formError, setFormError] = useState('');

  const todayStr = getTodayDateString();
  const dayNum = getWorkoutDayNumber(todayStr);
  const workout = getWorkoutForDate(todayStr);

  // Rotate quotes based on the day number
  const quoteIndex = Math.max(0, (dayNum - 1) % MOTIVATIONAL_QUOTES.length);
  const dailyQuote = MOTIVATIONAL_QUOTES[quoteIndex];

  // Todays tasks
  const todaysTasks = state.tasks.filter(task => isTaskScheduled(task, todayStr));
  const completions = state.dayEntries[todayStr]?.completions || {};

  // Streaks
  const { currentStreak, longestStreak } = calculateStreaks(state);

  // 90-day progress
  const progressPercent = Math.min(100, Math.max(0, (dayNum / 90) * 100));

  const handleToggleTask = (taskId: string) => {
    dispatch({
      type: 'TOGGLE_TASK_COMPLETION',
      payload: { date: todayStr, taskId }
    });
  };

  const handleDaySelect = (dayIndex: number) => {
    if (customDays.includes(dayIndex)) {
      setCustomDays(customDays.filter(d => d !== dayIndex));
    } else {
      setCustomDays([...customDays, dayIndex].sort());
    }
  };

  const handleQuickAddSubmit = (e: React.FormEvent) => {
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
    
    // Reset form
    setTaskName('');
    setCategory('learning');
    setDuration(30);
    setFrequencyType('daily');
    setCustomDays([1, 3, 5]);
    setFormError('');
    setShowQuickAdd(false);
  };

  // Category Icon helper
  const getCategoryIcon = (cat: string) => {
    switch(cat) {
      case 'learning': return <GraduationCap size={16} className="text-cyan-500" />;
      case 'fitness': return <Dumbbell size={16} className="text-emerald-500" />;
      case 'grooming': return <Sparkles size={16} className="text-purple-500" />;
      default: return <Smile size={16} className="text-zinc-500" />;
    }
  };

  const totalCompletedToday = todaysTasks.filter(t => completions[t.id]).length;
  const totalTasksToday = todaysTasks.length;
  const dayCompletionPercent = totalTasksToday > 0 ? (totalCompletedToday / totalTasksToday) * 100 : 0;

  return (
    <div className="space-y-8">
      {/* Welcome header & date picker override */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="font-heading font-extrabold text-3xl md:text-4xl text-zinc-900 dark:text-white tracking-tight">
            Summer Productivity Protocol
          </h1>
          <p className="text-zinc-500 dark:text-zinc-400 mt-1">
            Let's execute today's target items and stay on track.
          </p>
          <div className="flex items-center gap-4 mt-2">
            <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">Start Date:</label>
            <input
              type="date"
              className="px-2 py-1 border border-zinc-200 dark:border-zinc-800 rounded"
              value={state.startDate}
              onChange={(e)=> dispatch({type:'SET_START_DATE', payload:e.target.value})}
            />
            <button
              onClick={()=> dispatch({type:'RESTART_PROTOCOL', payload:state.startDate})}
              className="px-3 py-1 bg-amber-500/10 text-amber-600 dark:text-amber-400 rounded hover:bg-amber-500/20"
            >Restart Protocol</button>
          </div>
        </div>
        <div className="flex items-center gap-3 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 px-4 py-2.5 rounded-2xl shadow-sm text-sm self-start md:self-auto">
          <Calendar size={16} className="text-emerald-500" />
          <span className="font-semibold text-zinc-700 dark:text-zinc-300">
            {new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' })}
          </span>
          <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
            Day {dayNum}
          </span>
        </div>
      </div>

      {/* Motivational Quote */}
      <div className="relative overflow-hidden rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 p-6 md:p-8 shadow-sm">
        <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/5 dark:bg-emerald-500/10 rounded-full blur-3xl -z-10" />
        <div className="absolute bottom-0 left-1/4 w-48 h-48 bg-cyan-500/5 dark:bg-cyan-500/10 rounded-full blur-2xl -z-10" />
        <div className="flex items-start gap-4">
          <div className="p-3 rounded-2xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
            <Sparkles size={24} className="animate-spin-slow" />
          </div>
          <div>
            <span className="text-xs font-bold tracking-widest text-emerald-500 uppercase">Daily Protocol Mindset</span>
            <p className="text-lg md:text-xl font-medium text-zinc-800 dark:text-zinc-200 mt-1 tracking-tight leading-relaxed italic">
              "{dailyQuote}"
            </p>
          </div>
        </div>
      </div>

      {/* Streaks & Progress Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Current Streak */}
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 flex items-center gap-6 shadow-sm relative group overflow-hidden">
          <div className="p-4 rounded-2xl bg-amber-500/10 dark:bg-amber-500/5 text-amber-500">
            <Flame size={32} className="fill-amber-500/20 group-hover:scale-110 transition-transform duration-200" />
          </div>
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">Current Streak</span>
            <div className="flex items-baseline gap-1 mt-1">
              <span className="text-4xl font-heading font-extrabold text-zinc-800 dark:text-zinc-100">{currentStreak}</span>
              <span className="text-sm text-zinc-500">{currentStreak === 1 ? 'day' : 'days'}</span>
            </div>
          </div>
          <div className="absolute top-0 right-0 p-3 text-zinc-100 dark:text-zinc-800 font-extrabold text-6xl select-none opacity-5 pointer-events-none font-heading">
            FIRE
          </div>
        </div>

        {/* Longest Streak */}
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 flex items-center gap-6 shadow-sm relative group overflow-hidden">
          <div className="p-4 rounded-2xl bg-emerald-500/10 dark:bg-emerald-500/5 text-emerald-500">
            <Award size={32} className="group-hover:scale-110 transition-transform duration-200" />
          </div>
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">Longest Streak</span>
            <div className="flex items-baseline gap-1 mt-1">
              <span className="text-4xl font-heading font-extrabold text-zinc-800 dark:text-zinc-100">{longestStreak}</span>
              <span className="text-sm text-zinc-500">{longestStreak === 1 ? 'day' : 'days'}</span>
            </div>
          </div>
          <div className="absolute top-0 right-0 p-3 text-zinc-100 dark:text-zinc-800 font-extrabold text-6xl select-none opacity-5 pointer-events-none font-heading">
            BEST
          </div>
        </div>

        {/* 90-Day Progress */}
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 flex flex-col justify-center shadow-sm relative overflow-hidden">
          <div className="flex justify-between items-center mb-3">
            <span className="text-xs font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">90-Day Protocol Progress</span>
            <span className="text-sm font-extrabold text-emerald-500">{progressPercent.toFixed(0)}%</span>
          </div>
          <div className="w-full bg-zinc-100 dark:bg-zinc-800 h-3.5 rounded-full overflow-hidden mb-2">
            <div 
              className="bg-gradient-to-r from-emerald-500 to-cyan-500 h-full rounded-full transition-all duration-500 shadow-inner"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
          <span className="text-xs text-zinc-500 dark:text-zinc-400 font-medium">
            Day {dayNum} of 90 • {90 - dayNum} days remaining
          </span>
        </div>
      </div>

      {/* Daily Checklist & Workout Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Checklist */}
        <div className="lg:col-span-2 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 md:p-8 shadow-sm space-y-6">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="font-heading font-extrabold text-xl text-zinc-900 dark:text-white flex items-center gap-2">
                <CheckCircle2 className="text-emerald-500" size={20} />
                Today's Protocol checklist
              </h2>
              <p className="text-zinc-500 dark:text-zinc-400 text-xs mt-0.5">
                {totalCompletedToday} of {totalTasksToday} tasks finished
              </p>
            </div>
            <button
              onClick={() => setShowQuickAdd(true)}
              className="flex items-center gap-1 px-3.5 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200 text-white font-semibold text-xs transition-all cursor-pointer shadow-sm"
            >
              <Plus size={14} />
              Quick Add
            </button>
          </div>

          {/* Progress Bar of Checklist */}
          {totalTasksToday > 0 && (
            <div className="w-full bg-zinc-100 dark:bg-zinc-800 h-1.5 rounded-full overflow-hidden">
              <div 
                className="bg-emerald-500 h-full rounded-full transition-all duration-300"
                style={{ width: `${dayCompletionPercent}%` }}
              />
            </div>
          )}

          {/* Checklist Items */}
          <div className="space-y-3">
            {todaysTasks.length === 0 ? (
              <div className="py-12 text-center text-zinc-400 dark:text-zinc-500">
                <Smile size={36} className="mx-auto mb-2 opacity-50" />
                <p className="text-sm">No tasks scheduled for today.</p>
                <p className="text-xs mt-1">Add custom tasks or enjoy your free day!</p>
              </div>
            ) : (
              todaysTasks.map(task => {
                const isCompleted = !!completions[task.id];
                return (
                  <div 
                    key={task.id}
                    onClick={() => handleToggleTask(task.id)}
                    className={`flex items-center justify-between p-4 rounded-2xl border transition-all duration-200 cursor-pointer ${
                      isCompleted 
                        ? 'bg-emerald-500/5 border-emerald-500/20 dark:border-emerald-500/10 text-zinc-400 dark:text-zinc-500' 
                        : 'bg-zinc-50 border-zinc-100 dark:bg-zinc-900 dark:border-zinc-800 hover:bg-zinc-100/60 dark:hover:bg-zinc-800/40 text-zinc-800 dark:text-zinc-200'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <button className="text-zinc-400 hover:text-emerald-500 transition-colors focus:outline-none">
                        {isCompleted ? (
                          <CheckCircle2 className="text-emerald-500 fill-emerald-500/10" size={22} />
                        ) : (
                          <Circle size={22} className="text-zinc-300 dark:text-zinc-700" />
                        )}
                      </button>
                      <div>
                        <span className={`font-semibold text-sm ${isCompleted ? 'line-through opacity-60' : ''}`}>
                          {task.name}
                        </span>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="flex items-center gap-1 text-[10px] text-zinc-400 dark:text-zinc-500">
                            {getCategoryIcon(task.category)}
                            {task.category.toUpperCase()}
                          </span>
                          {task.targetDuration > 0 && (
                            <span className="text-[10px] text-zinc-400 dark:text-zinc-500 bg-zinc-100 dark:bg-zinc-800 px-1.5 py-0.5 rounded">
                              {task.targetDuration >= 60 
                                ? `${Math.floor(task.targetDuration / 60)}h${task.targetDuration % 60 > 0 ? ` ${task.targetDuration % 60}m` : ''}` 
                                : `${task.targetDuration} min`
                              }
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Today's Workout Highlights */}
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 md:p-8 shadow-sm flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-zinc-400">
              <Dumbbell size={18} className="text-emerald-500" />
              <span className="text-xs font-bold uppercase tracking-wider">Today's Workout Target</span>
            </div>

            <div className="space-y-2">
              <div className="flex items-baseline gap-2">
                <h3 className="font-heading font-extrabold text-2xl text-zinc-900 dark:text-white">
                  {workout.splitLabel}
                </h3>
                <span className="text-xs font-bold text-zinc-400 dark:text-zinc-500">
                  (Day {dayNum})
                </span>
              </div>
              <span className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-bold uppercase ${
                workout.type === 'recovery' 
                  ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400' 
                  : 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
              }`}>
                {dayNum <= 30 ? 'Foundation Tier' : dayNum <= 60 ? 'Overload Tier' : 'Elite Tier'}
              </span>
            </div>

            <hr className="border-zinc-100 dark:border-zinc-800" />

            <div className="space-y-3">
              <span className="text-xs font-semibold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider block">Exercises:</span>
              <ul className="space-y-2">
                {workout.exercises.map((ex, idx) => (
                  <li key={idx} className="flex items-start gap-2.5 text-sm font-medium text-zinc-700 dark:text-zinc-300">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-2 flex-shrink-0" />
                    <span>{ex}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="mt-8 pt-4 border-t border-zinc-100 dark:border-zinc-800">
            <Link 
              to="/fitness" 
              className="flex items-center justify-center gap-2 w-full py-3 rounded-2xl bg-zinc-50 hover:bg-zinc-100 dark:bg-zinc-800/40 dark:hover:bg-zinc-800/80 border border-zinc-200/50 dark:border-zinc-800/80 text-sm font-semibold transition-all"
            >
              <TrendingUp size={16} />
              Open Fitness Center
            </Link>
          </div>
        </div>
      </div>

      {/* Quick Add Modal */}
      {showQuickAdd && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl w-full max-w-md p-6 shadow-2xl relative animate-scale-up">
            <button 
              onClick={() => {
                setShowQuickAdd(false);
                setFormError('');
              }}
              className="absolute top-4 right-4 p-1 rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-850 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 transition-colors cursor-pointer"
            >
              <X size={18} />
            </button>
            <h3 className="font-heading font-extrabold text-xl mb-4 text-zinc-900 dark:text-white flex items-center gap-2">
              <Plus size={20} className="text-emerald-500" />
              Quick Add Task
            </h3>
            
            <form onSubmit={handleQuickAddSubmit} className="space-y-4">
              {formError && (
                <div className="p-3 text-xs rounded-xl bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400 font-semibold">
                  {formError}
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider mb-1.5">Task Name</label>
                <input 
                  type="text" 
                  value={taskName}
                  onChange={(e) => setTaskName(e.target.value)}
                  placeholder="e.g. Read 15 pages"
                  className="w-full px-4 py-2.5 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider mb-1.5">Category</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as any)}
                    className="w-full px-4 py-2.5 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-sm cursor-pointer"
                  >
                    <option value="learning">Learning</option>
                    <option value="fitness">Fitness</option>
                    <option value="grooming">Grooming</option>
                    <option value="other">Other</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider mb-1.5">Duration (mins)</label>
                  <input 
                    type="number" 
                    value={duration}
                    min={0}
                    onChange={(e) => setDuration(Math.max(0, parseInt(e.target.value) || 0))}
                    className="w-full px-4 py-2.5 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-sm"
                  />
                </div>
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
                className="w-full mt-2 py-3 rounded-2xl bg-emerald-500 hover:bg-emerald-600 dark:bg-emerald-400 dark:hover:bg-emerald-500 dark:text-zinc-950 text-white font-semibold text-sm transition-all cursor-pointer shadow-md shadow-emerald-500/10"
              >
                Create Task
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
