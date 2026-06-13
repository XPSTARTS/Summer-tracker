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
  Smile
} from 'lucide-react';

export const Fitness: React.FC = () => {
  const { state, dispatch, getWorkoutForDate, getWorkoutDayNumber } = useTracker();
  const [selectedDateStr, setSelectedDateStr] = useState(getTodayDateString());
  const [checkedExercises, setCheckedExercises] = useState<Record<string, boolean>>({});

  const dayNum = getWorkoutDayNumber(selectedDateStr);
  const workout = getWorkoutForDate(selectedDateStr);
  
  // Find current day entry
  const entry = state.dayEntries[selectedDateStr] || {
    date: selectedDateStr,
    completions: {},
    journalWhat: '',
    journalMissed: '',
    dietClean: false,
    waterIntake: 0,
    calorieIntake: 0
  };

  const handlePrevDay = () => {
    const d = new Date(selectedDateStr);
    d.setDate(d.getDate() - 1);
    setSelectedDateStr(d.toISOString().split('T')[0]);
  };

  const handleNextDay = () => {
    const d = new Date(selectedDateStr);
    d.setDate(d.getDate() + 1);
    setSelectedDateStr(d.toISOString().split('T')[0]);
  };

  const handleGoToToday = () => {
    setSelectedDateStr(getTodayDateString());
  };

  // Diet Handlers
  const handleToggleDietClean = () => {
    dispatch({
      type: 'UPDATE_DIET_AND_HEALTH',
      payload: { date: selectedDateStr, dietClean: !entry.dietClean }
    });
  };

  const handleUpdateWater = (amount: number) => {
    const newIntake = Math.max(0, entry.waterIntake + amount);
    dispatch({
      type: 'UPDATE_DIET_AND_HEALTH',
      payload: { date: selectedDateStr, waterIntake: newIntake }
    });
  };

  const handleUpdateCalories = (amount: number) => {
    const newCal = Math.max(0, entry.calorieIntake + amount);
    dispatch({
      type: 'UPDATE_DIET_AND_HEALTH',
      payload: { date: selectedDateStr, calorieIntake: newCal }
    });
  };

  const handleSetCaloriesRaw = (val: string) => {
    const kcal = Math.max(0, parseInt(val) || 0);
    dispatch({
      type: 'UPDATE_DIET_AND_HEALTH',
      payload: { date: selectedDateStr, calorieIntake: kcal }
    });
  };

  // Check if grooming task is scheduled today and handle completion
  const groomingTask = state.tasks.find(t => t.id === 'default-grooming');
  const isGroomingScheduled = groomingTask ? isTaskScheduled(groomingTask, selectedDateStr) : false;
  const isGroomingCompleted = groomingTask ? !!entry.completions[groomingTask.id] : false;

  const handleToggleGrooming = () => {
    if (groomingTask) {
      dispatch({
        type: 'TOGGLE_TASK_COMPLETION',
        payload: { date: selectedDateStr, taskId: groomingTask.id }
      });
    }
  };

  // Exercise checkoff helper (local page state for interactive list)
  const toggleExerciseCheck = (exKey: string) => {
    setCheckedExercises(prev => ({
      ...prev,
      [exKey]: !prev[exKey]
    }));
  };

  // Water targets (e.g. 3000 ml) and calories target (e.g. 2300 kcal)
  const waterTarget = 3000;
  const calorieTarget = 2300;

  const waterPercent = Math.min(100, (entry.waterIntake / waterTarget) * 100);
  const caloriePercent = Math.min(100, (entry.calorieIntake / calorieTarget) * 100);

  // Formatted date string
  const formattedDate = new Date(selectedDateStr).toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });

  return (
    <div className="space-y-8">
      {/* Date Navigation Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-4 rounded-3xl shadow-sm">
        <div className="flex items-center justify-between md:justify-start gap-4">
          <button 
            onClick={handlePrevDay}
            className="p-2 rounded-xl border border-zinc-200 dark:border-zinc-800 text-zinc-500 hover:text-zinc-850 dark:hover:text-zinc-200 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
          >
            <ChevronLeft size={18} />
          </button>
          
          <div className="text-center md:text-left">
            <h2 className="font-heading font-extrabold text-base md:text-lg text-zinc-950 dark:text-white leading-tight">
              {formattedDate}
            </h2>
            <span className="text-xs font-semibold text-emerald-500">
              Protocol Day {dayNum} {dayNum >= 1 && dayNum <= 90 ? '' : '(Out of Range)'}
            </span>
          </div>

          <button 
            onClick={handleNextDay}
            className="p-2 rounded-xl border border-zinc-200 dark:border-zinc-800 text-zinc-500 hover:text-zinc-850 dark:hover:text-zinc-200 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
          >
            <ChevronRight size={18} />
          </button>
        </div>

        {selectedDateStr !== getTodayDateString() && (
          <button
            onClick={handleGoToToday}
            className="px-4 py-2 rounded-xl text-xs font-bold bg-emerald-500 hover:bg-emerald-600 dark:bg-emerald-400 dark:hover:bg-emerald-505 dark:text-zinc-950 text-white transition-colors cursor-pointer shadow-sm shadow-emerald-500/10"
          >
            Go to Today
          </button>
        )}
      </div>

      {/* Main 2-column details */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Workout Plan Section - 7 columns */}
        <div className="lg:col-span-7 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 md:p-8 shadow-sm flex flex-col justify-between">
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="p-2.5 bg-emerald-500/10 text-emerald-500 rounded-2xl">
                  <Dumbbell size={22} />
                </div>
                <div>
                  <h3 className="font-heading font-extrabold text-xl text-zinc-900 dark:text-white capitalize">
                    {workout.type} Workout
                  </h3>
                  <span className="text-xs text-zinc-400 dark:text-zinc-500">Day {dayNum} of 90</span>
                </div>
              </div>
              
              <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${
                workout.type === 'recovery'
                  ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/15'
                  : 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/15'
              }`}>
                {dayNum <= 30 ? 'Foundation Tier' : dayNum <= 60 ? 'Overload Tier (+20%)' : 'Elite variations'}
              </span>
            </div>

            <hr className="border-zinc-100 dark:border-zinc-800" />

            {/* Instruction list */}
            <div className="space-y-4">
              <span className="text-xs font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-widest block">Interactive exercise card:</span>
              
              <div className="space-y-2.5">
                {workout.exercises.map((exercise, index) => {
                  const exKey = `${selectedDateStr}-${workout.type}-${index}`;
                  const isChecked = !!checkedExercises[exKey];
                  return (
                    <div 
                      key={index}
                      onClick={() => toggleExerciseCheck(exKey)}
                      className={`flex items-center gap-3.5 p-4 rounded-2xl border cursor-pointer transition-all duration-150 ${
                        isChecked
                          ? 'bg-emerald-500/5 border-emerald-500/10 text-zinc-400 dark:text-zinc-500'
                          : 'bg-zinc-50 dark:bg-zinc-800/20 border-zinc-100 dark:border-zinc-800 hover:bg-zinc-100/40 dark:hover:bg-zinc-800/40'
                      }`}
                    >
                      <div className="flex-shrink-0">
                        {isChecked ? (
                          <CheckSquare className="text-emerald-500" size={20} />
                        ) : (
                          <div className="w-5 h-5 rounded border border-zinc-300 dark:border-zinc-700" />
                        )}
                      </div>
                      <span className={`text-sm font-semibold leading-relaxed ${isChecked ? 'line-through opacity-60' : 'text-zinc-800 dark:text-zinc-200'}`}>
                        {exercise}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="mt-8 p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-800/20 text-xs text-zinc-500 dark:text-zinc-400 flex items-start gap-2.5 leading-relaxed">
            <Flame size={16} className="text-emerald-500 mt-0.5 flex-shrink-0" />
            <p>
              Workouts progressive load cycle is: Monday/Thursday (Cardio), Tuesday/Friday (Push), Wednesday/Saturday (Pull-Lower), and Sunday (Recovery). Complete these steps and check them off to build your physique.
            </p>
          </div>
        </div>

        {/* Diet & Grooming Section - 5 columns */}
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

            {/* Eat Clean Switch */}
            <div className="flex items-center justify-between p-4 rounded-2xl border border-zinc-100 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-850">
              <div className="space-y-0.5">
                <span className="text-sm font-bold text-zinc-800 dark:text-zinc-100">Eat Clean (Diet Target)</span>
                <p className="text-[11px] text-zinc-400 dark:text-zinc-500">Unprocessed foods, whole ingredients</p>
              </div>
              <button 
                onClick={handleToggleDietClean}
                className={`w-12 h-6 flex items-center rounded-full p-1 cursor-pointer transition-colors ${
                  entry.dietClean ? 'bg-emerald-500' : 'bg-zinc-300 dark:bg-zinc-700'
                }`}
              >
                <div className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform duration-200 ${
                  entry.dietClean ? 'translate-x-6' : 'translate-x-0'
                }`} />
              </button>
            </div>

            {/* Water Tracker */}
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
                <div 
                  className="bg-cyan-500 h-full rounded-full transition-all duration-350"
                  style={{ width: `${waterPercent}%` }}
                />
              </div>
              <div className="grid grid-cols-3 gap-2">
                <button 
                  onClick={() => handleUpdateWater(250)}
                  className="py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 text-xs font-bold hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-all cursor-pointer"
                >
                  +250ml
                </button>
                <button 
                  onClick={() => handleUpdateWater(500)}
                  className="py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 text-xs font-bold hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-all cursor-pointer"
                >
                  +500ml
                </button>
                <button 
                  onClick={() => handleUpdateWater(-250)}
                  disabled={entry.waterIntake <= 0}
                  className="py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 text-xs font-bold hover:bg-zinc-50 dark:hover:bg-zinc-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all cursor-pointer"
                >
                  -250ml
                </button>
              </div>
            </div>

            {/* Calories Tracker */}
            <div className="space-y-3">
              <div className="flex justify-between items-end">
                <div className="flex items-center gap-1.5">
                  <Utensils size={16} className="text-orange-500" />
                  <span className="text-xs font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-wide">Calorie Intake</span>
                </div>
                <span className="text-xs font-bold text-zinc-800 dark:text-zinc-200">
                  {entry.calorieIntake} <span className="text-zinc-400">/ {calorieTarget} kcal ({caloriePercent.toFixed(0)}%)</span>
                </span>
              </div>
              <div className="w-full bg-zinc-100 dark:bg-zinc-800 h-2 rounded-full overflow-hidden">
                <div 
                  className="bg-orange-500 h-full rounded-full transition-all duration-350"
                  style={{ width: `${caloriePercent}%` }}
                />
              </div>
              <div className="flex gap-2">
                <input 
                  type="number"
                  placeholder="kcal"
                  value={entry.calorieIntake || ''}
                  onChange={(e) => handleSetCaloriesRaw(e.target.value)}
                  className="w-1/3 px-3 py-2 border border-zinc-200 dark:border-zinc-800 rounded-xl bg-zinc-50 dark:bg-zinc-900 text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-emerald-500"
                />
                <button 
                  onClick={() => handleUpdateCalories(250)}
                  className="flex-1 py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 text-xs font-bold hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-all cursor-pointer"
                >
                  +250
                </button>
                <button 
                  onClick={() => handleUpdateCalories(500)}
                  className="flex-1 py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 text-xs font-bold hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-all cursor-pointer"
                >
                  +500
                </button>
              </div>
            </div>
          </div>

          {/* Grooming Section Card */}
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
                  {isGroomingCompleted ? (
                    <CheckSquare size={22} className="text-purple-500" />
                  ) : (
                    <div className="w-5.5 h-5.5 rounded border border-zinc-350 dark:border-zinc-700" />
                  )}
                </div>
                <div>
                  <span className={`text-sm font-bold block ${isGroomingCompleted ? 'line-through opacity-70' : 'text-zinc-800 dark:text-zinc-200'}`}>
                    Grooming Routine
                  </span>
                  <span className="text-[10px] text-zinc-400 dark:text-zinc-500">Scheduled: Mondays, Wednesdays, and Fridays (3x/week)</span>
                </div>
              </div>
            ) : (
              <div className="p-6 text-center border border-dashed border-zinc-200 dark:border-zinc-800 rounded-2xl text-zinc-450 dark:text-zinc-500">
                <Smile size={32} className="mx-auto mb-2 opacity-50" />
                <span className="text-sm font-semibold block text-zinc-650 dark:text-zinc-450">Grooming Routine: Rest Day</span>
                <span className="text-[10px] text-zinc-400 mt-1 block">Scheduled on Mon/Wed/Fri. Stay fresh!</span>
              </div>
            )}
          </div>

        </div>

      </div>
    </div>
  );
};
