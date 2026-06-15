import React, { useState } from 'react';
import { useTracker, getTodayDateString, isTaskScheduled } from '../context/TrackerContext';
import {
  ChevronLeft,
  ChevronRight,
  Dumbbell,
  Droplet,
  Utensils,
  CheckSquare,
  Sparkles,
  Flame,
  Smile,
  CheckCircle2,
  Circle,
  Quote
} from 'lucide-react';

// Colour theme per workout type
const splitColors: Record<string, { bg: string; text: string; border: string; badge: string }> = {
  upper:    { bg: 'bg-blue-500/10',   text: 'text-blue-500',   border: 'border-blue-500/15',   badge: 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20' },
  lower:    { bg: 'bg-violet-500/10', text: 'text-violet-500', border: 'border-violet-500/15', badge: 'bg-violet-500/10 text-violet-600 dark:text-violet-400 border-violet-500/20' },
  cardio:   { bg: 'bg-rose-500/10',   text: 'text-rose-500',   border: 'border-rose-500/15',   badge: 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20' },
  recovery: { bg: 'bg-amber-500/10',  text: 'text-amber-500',  border: 'border-amber-500/15',  badge: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20' },
};

export const Fitness: React.FC = () => {
  const { state, dispatch, getWorkoutForDate, getWorkoutDayNumber } = useTracker();
  const [selectedDateStr, setSelectedDateStr] = useState(getTodayDateString());

  const dayNum    = getWorkoutDayNumber(selectedDateStr);
  const workout   = getWorkoutForDate(selectedDateStr);
  const colors    = splitColors[workout.type] ?? splitColors.recovery;

  const entry = state.dayEntries[selectedDateStr] || {
    date: selectedDateStr,
    completions: {},
    journalWhat: '',
    journalMissed: '',
    dietClean: false,
    waterIntake: 0,
    calorieIntake: 0,
  };

  // ─── navigation ───────────────────────────────────────────────
  const handlePrevDay = () => {
    const d = new Date(selectedDateStr); d.setDate(d.getDate() - 1);
    setSelectedDateStr(d.toISOString().split('T')[0]);
  };
  const handleNextDay = () => {
    const d = new Date(selectedDateStr); d.setDate(d.getDate() + 1);
    setSelectedDateStr(d.toISOString().split('T')[0]);
  };
  const handleGoToToday = () => setSelectedDateStr(getTodayDateString());

  // ─── single workout toggle (uses the default-workout task id) ──
  const workoutTask  = state.tasks.find(t => t.id === 'default-workout');
  const workoutDone  = !!(entry.completions['default-workout']);
  const handleToggleWorkout = () => {
    dispatch({ type: 'TOGGLE_TASK_COMPLETION', payload: { date: selectedDateStr, taskId: 'default-workout' } });
  };

  // ─── diet handlers ─────────────────────────────────────────────
  const handleToggleDietClean = () =>
    dispatch({ type: 'UPDATE_DIET_AND_HEALTH', payload: { date: selectedDateStr, dietClean: !entry.dietClean } });

  const handleUpdateWater = (amount: number) => {
    const newIntake = Math.max(0, entry.waterIntake + amount);
    dispatch({ type: 'UPDATE_DIET_AND_HEALTH', payload: { date: selectedDateStr, waterIntake: newIntake } });
  };

  const handleUpdateCalories = (amount: number) => {
    const newCal = Math.max(0, entry.calorieIntake + amount);
    dispatch({ type: 'UPDATE_DIET_AND_HEALTH', payload: { date: selectedDateStr, calorieIntake: newCal } });
  };

  const handleSetCaloriesRaw = (val: string) => {
    const kcal = Math.max(0, parseInt(val) || 0);
    dispatch({ type: 'UPDATE_DIET_AND_HEALTH', payload: { date: selectedDateStr, calorieIntake: kcal } });
  };

  // ─── grooming ──────────────────────────────────────────────────
  const groomingTask      = state.tasks.find(t => t.id === 'default-grooming');
  const isGroomingScheduled  = groomingTask ? isTaskScheduled(groomingTask, selectedDateStr) : false;
  const isGroomingCompleted  = groomingTask ? !!entry.completions[groomingTask.id] : false;
  const handleToggleGrooming = () => {
    if (groomingTask)
      dispatch({ type: 'TOGGLE_TASK_COMPLETION', payload: { date: selectedDateStr, taskId: groomingTask.id } });
  };

  // ─── misc ──────────────────────────────────────────────────────
  const waterTarget     = 3000;
  const calorieTarget   = 2300;
  const waterPercent    = Math.min(100, (entry.waterIntake / waterTarget) * 100);
  const caloriePercent  = Math.min(100, (entry.calorieIntake / calorieTarget) * 100);

  const formattedDate = new Date(selectedDateStr).toLocaleDateString(undefined, {
    weekday: 'long', month: 'short', day: 'numeric', year: 'numeric',
  });

  const tierLabel =
    dayNum <= 30 ? 'Foundation Tier'
    : dayNum <= 60 ? 'Overload Tier'
    : 'Elite Tier';

  return (
    <div className="space-y-8">

      {/* ── Date Navigation ─────────────────────────────────── */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-4 rounded-3xl shadow-sm">
        <div className="flex items-center justify-between md:justify-start gap-4">
          <button onClick={handlePrevDay} className="p-2 rounded-xl border border-zinc-200 dark:border-zinc-800 text-zinc-500 hover:text-zinc-850 dark:hover:text-zinc-200 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors cursor-pointer">
            <ChevronLeft size={18} />
          </button>
          <div className="text-center md:text-left">
            <h2 className="font-heading font-extrabold text-base md:text-lg text-zinc-950 dark:text-white leading-tight">{formattedDate}</h2>
            <span className="text-xs font-semibold text-emerald-500">
              Protocol Day {dayNum} {dayNum >= 1 && dayNum <= 90 ? '' : '(Out of Range)'}
            </span>
          </div>
          <button onClick={handleNextDay} className="p-2 rounded-xl border border-zinc-200 dark:border-zinc-800 text-zinc-500 hover:text-zinc-850 dark:hover:text-zinc-200 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors cursor-pointer">
            <ChevronRight size={18} />
          </button>
        </div>
        {selectedDateStr !== getTodayDateString() && (
          <button onClick={handleGoToToday} className="px-4 py-2 rounded-xl text-xs font-bold bg-emerald-500 hover:bg-emerald-600 dark:bg-emerald-400 dark:text-zinc-950 text-white transition-colors cursor-pointer shadow-sm shadow-emerald-500/10">
            Go to Today
          </button>
        )}
      </div>

      {/* ── Main Grid ────────────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">

        {/* ── Workout Card (7 cols) ─────────────────────────── */}
        <div className="lg:col-span-7 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 md:p-8 shadow-sm flex flex-col gap-6">

          {/* Header row */}
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div className="flex items-center gap-3">
              <div className={`p-2.5 rounded-2xl ${colors.bg} ${colors.text}`}>
                <Dumbbell size={22} />
              </div>
              <div>
                <h3 className="font-heading font-extrabold text-xl text-zinc-900 dark:text-white">
                  {workout.splitLabel}
                </h3>
                <span className="text-xs text-zinc-400 dark:text-zinc-500">Day {dayNum} of 90</span>
              </div>
            </div>
            <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase border ${colors.badge}`}>
              {tierLabel}
            </span>
          </div>

          {/* Motivational quote for this split */}
          <div className={`flex items-start gap-3 p-4 rounded-2xl border ${colors.border} ${colors.bg}`}>
            <Quote size={16} className={`${colors.text} flex-shrink-0 mt-0.5`} />
            <p className={`text-sm font-medium italic leading-relaxed ${colors.text}`}>
              "{workout.quote}"
            </p>
          </div>

          <hr className="border-zinc-100 dark:border-zinc-800" />

          {/* Exercise recommendations — NO individual checkboxes */}
          <div className="space-y-3">
            <span className="text-xs font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-widest block">
              Recommended Exercises
            </span>
            <ul className="space-y-2.5">
              {workout.exercises.map((ex, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-3 p-3.5 rounded-2xl bg-zinc-50 dark:bg-zinc-800/30 border border-zinc-100 dark:border-zinc-800"
                >
                  <span className={`w-6 h-6 flex-shrink-0 rounded-full flex items-center justify-center text-[11px] font-extrabold ${colors.bg} ${colors.text}`}>
                    {idx + 1}
                  </span>
                  <span className="text-sm font-semibold text-zinc-700 dark:text-zinc-300 leading-relaxed">
                    {ex}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          {/* Single workout completion toggle */}
          <div
            onClick={handleToggleWorkout}
            className={`mt-auto flex items-center gap-4 p-4 rounded-2xl border cursor-pointer transition-all duration-200 ${
              workoutDone
                ? `${colors.bg} ${colors.border} ${colors.text}`
                : 'bg-zinc-50 dark:bg-zinc-800/20 border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-800/50'
            }`}
          >
            <div className="flex-shrink-0">
              {workoutDone
                ? <CheckCircle2 size={24} className={colors.text} />
                : <Circle size={24} className="text-zinc-400 dark:text-zinc-600" />
              }
            </div>
            <div>
              <span className={`text-sm font-bold block ${workoutDone ? colors.text : 'text-zinc-700 dark:text-zinc-300'}`}>
                {workoutDone ? 'Workout Completed! 🎉' : 'Mark Workout as Done'}
              </span>
              <span className="text-[11px] text-zinc-400 dark:text-zinc-500">
                Tap to toggle completion for today's {workout.splitLabel} session
              </span>
            </div>
          </div>
        </div>

        {/* ── Right Column (Diet + Grooming, 5 cols) ────────── */}
        <div className="lg:col-span-5 space-y-8">

          {/* Diet Tracker Card */}
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 md:p-8 shadow-sm space-y-6">
            <div className="flex items-center gap-2.5">
              <div className="p-2.5 bg-rose-500/10 text-rose-500 rounded-2xl">
                <Utensils size={20} />
              </div>
              <h3 className="font-heading font-extrabold text-lg text-zinc-900 dark:text-white">
                Diet & Nutrition
              </h3>
            </div>

            {/* Eat Clean toggle */}
            <div className="flex items-center justify-between p-4 rounded-2xl border border-zinc-100 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-850">
              <div className="space-y-0.5">
                <span className="text-sm font-bold text-zinc-800 dark:text-zinc-100">Eat Clean Today</span>
                <p className="text-[11px] text-zinc-400 dark:text-zinc-500">Whole foods, no junk</p>
              </div>
              <button
                onClick={handleToggleDietClean}
                className={`w-12 h-6 flex items-center rounded-full p-1 cursor-pointer transition-colors ${entry.dietClean ? 'bg-emerald-500' : 'bg-zinc-300 dark:bg-zinc-700'}`}
              >
                <div className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform duration-200 ${entry.dietClean ? 'translate-x-6' : 'translate-x-0'}`} />
              </button>
            </div>

            {/* Water */}
            <div className="space-y-3">
              <div className="flex justify-between items-end">
                <div className="flex items-center gap-1.5">
                  <Droplet size={16} className="text-cyan-500" />
                  <span className="text-xs font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-wide">Water Intake</span>
                </div>
                <span className="text-xs font-bold text-zinc-800 dark:text-zinc-200">
                  {entry.waterIntake} <span className="text-zinc-400">/ {waterTarget} ml ({waterPercent.toFixed(0)}%)</span>
                </span>
              </div>
              <div className="w-full bg-zinc-100 dark:bg-zinc-800 h-2 rounded-full overflow-hidden">
                <div className="bg-cyan-500 h-full rounded-full transition-all duration-350" style={{ width: `${waterPercent}%` }} />
              </div>
              <div className="grid grid-cols-3 gap-2">
                <button onClick={() => handleUpdateWater(250)}  className="py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 text-xs font-bold hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-all cursor-pointer">+250ml</button>
                <button onClick={() => handleUpdateWater(500)}  className="py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 text-xs font-bold hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-all cursor-pointer">+500ml</button>
                <button onClick={() => handleUpdateWater(-250)} disabled={entry.waterIntake <= 0} className="py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 text-xs font-bold hover:bg-zinc-50 dark:hover:bg-zinc-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all cursor-pointer">-250ml</button>
              </div>
            </div>

            {/* Calories */}
            <div className="space-y-3">
              <div className="flex justify-between items-end">
                <div className="flex items-center gap-1.5">
                  <Flame size={16} className="text-orange-500" />
                  <span className="text-xs font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-wide">Calorie Intake</span>
                </div>
                <span className="text-xs font-bold text-zinc-800 dark:text-zinc-200">
                  {entry.calorieIntake} <span className="text-zinc-400">/ {calorieTarget} kcal ({caloriePercent.toFixed(0)}%)</span>
                </span>
              </div>
              <div className="w-full bg-zinc-100 dark:bg-zinc-800 h-2 rounded-full overflow-hidden">
                <div className="bg-orange-500 h-full rounded-full transition-all duration-350" style={{ width: `${caloriePercent}%` }} />
              </div>
              <div className="flex gap-2">
                <input
                  type="number"
                  placeholder="kcal"
                  value={entry.calorieIntake || ''}
                  onChange={(e) => handleSetCaloriesRaw(e.target.value)}
                  className="w-1/3 px-3 py-2 border border-zinc-200 dark:border-zinc-800 rounded-xl bg-zinc-50 dark:bg-zinc-900 text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-emerald-500"
                />
                <button onClick={() => handleUpdateCalories(250)} className="flex-1 py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 text-xs font-bold hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-all cursor-pointer">+250</button>
                <button onClick={() => handleUpdateCalories(500)} className="flex-1 py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 text-xs font-bold hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-all cursor-pointer">+500</button>
              </div>
            </div>
          </div>

          {/* Grooming Card */}
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 md:p-8 shadow-sm space-y-6">
            <div className="flex items-center gap-2.5">
              <div className="p-2.5 bg-purple-500/10 text-purple-500 rounded-2xl">
                <Sparkles size={20} />
              </div>
              <h3 className="font-heading font-extrabold text-lg text-zinc-900 dark:text-white">
                Grooming & Routine
              </h3>
            </div>

            {isGroomingScheduled ? (
              <div
                onClick={handleToggleGrooming}
                className={`flex items-center gap-4 p-4 rounded-2xl border cursor-pointer transition-all duration-200 ${
                  isGroomingCompleted
                    ? 'bg-purple-500/5 border-purple-500/20 text-purple-600 dark:text-purple-400'
                    : 'bg-zinc-50 dark:bg-zinc-850 border-zinc-100 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-800'
                }`}
              >
                <div>
                  {isGroomingCompleted
                    ? <CheckSquare size={22} className="text-purple-500" />
                    : <div className="w-5.5 h-5.5 rounded border border-zinc-350 dark:border-zinc-700" />
                  }
                </div>
                <div>
                  <span className={`text-sm font-bold block ${isGroomingCompleted ? 'line-through opacity-70' : 'text-zinc-800 dark:text-zinc-200'}`}>
                    Grooming Routine
                  </span>
                  <span className="text-[10px] text-zinc-400 dark:text-zinc-500">Scheduled: Mon, Wed & Fri</span>
                </div>
              </div>
            ) : (
              <div className="p-6 text-center border border-dashed border-zinc-200 dark:border-zinc-800 rounded-2xl text-zinc-450 dark:text-zinc-500">
                <Smile size={32} className="mx-auto mb-2 opacity-50" />
                <span className="text-sm font-semibold block text-zinc-650 dark:text-zinc-450">Rest Day for Grooming</span>
                <span className="text-[10px] text-zinc-400 mt-1 block">Scheduled on Mon / Wed / Fri</span>
              </div>
            )}
          </div>

        </div>
      </div>
    </div>
  );
};
