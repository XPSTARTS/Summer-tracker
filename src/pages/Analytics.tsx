import React, { useState } from 'react';
import { useTracker, getTodayDateString, isTaskScheduled, calculateTaskStreaks, getDaysDifference } from '../context/TrackerContext';
import type { Task } from '../types';
import { 
  BarChart3, 
  TrendingUp, 
  AlertCircle, 
  Flame, 
  Award, 
  Calendar,
  Info,
  CheckCircle
} from 'lucide-react';

export const Analytics: React.FC = () => {
  const { state } = useTracker();
  const [hoveredDay, setHoveredDay] = useState<{ dayNum: number; dateStr: string; completed: number; scheduled: number } | null>(null);

  const todayStr = getTodayDateString();

  // Compute analytics for each task
  interface TaskStats {
    task: Task;
    completed: number;
    expectedSoFar: number;
    totalExpected90: number;
    currentStreak: number;
    longestStreak: number;
    skips: number;
    completionRate: number;
  }

  const taskStatsList: TaskStats[] = state.tasks.map(task => {
    // Count completions
    const completed = Object.values(state.dayEntries).filter(
      entry => entry.completions?.[task.id] === true
    ).length;

    // Calculate total expected over 90 days
    let totalExpected90 = 0;
    const start = new Date(state.startDate);
    for (let i = 0; i < 90; i++) {
      const checkDate = new Date(start);
      checkDate.setDate(start.getDate() + i);
      const dateStr = checkDate.toISOString().split('T')[0];
      if (isTaskScheduled(task, dateStr)) {
        totalExpected90++;
      }
    }

    // Expected so far (from startDate to today)
    let expectedSoFar = 0;
    const totalDays = Math.max(0, getDaysDifference(state.startDate, todayStr) + 1);
    for (let i = 0; i < totalDays; i++) {
      const checkDate = new Date(start);
      checkDate.setDate(start.getDate() + i);
      const dateStr = checkDate.toISOString().split('T')[0];
      if (isTaskScheduled(task, dateStr)) {
        expectedSoFar++;
      }
    }

    const { currentStreak, longestStreak } = calculateTaskStreaks(state, task.id);
    const skips = Math.max(0, expectedSoFar - completed);
    const completionRate = expectedSoFar > 0 ? (completed / expectedSoFar) * 100 : 0;

    return {
      task,
      completed,
      expectedSoFar,
      totalExpected90,
      currentStreak,
      longestStreak,
      skips,
      completionRate
    };
  });

  // Most Skipped Task
  const skippedTasksSorted = [...taskStatsList]
    .filter(stat => stat.skips > 0)
    .sort((a, b) => b.skips - a.skips);
  
  const mostSkipped = skippedTasksSorted.length > 0 ? skippedTasksSorted[0] : null;

  // Perfect Days Count
  let perfectDaysCount = 0;
  let totalTrackedDays = Math.max(0, getDaysDifference(state.startDate, todayStr) + 1);
  const start = new Date(state.startDate);
  
  for (let i = 0; i < totalTrackedDays; i++) {
    const checkDate = new Date(start);
    checkDate.setDate(start.getDate() + i);
    const dateStr = checkDate.toISOString().split('T')[0];
    const scheduled = state.tasks.filter(t => isTaskScheduled(t, dateStr));
    
    if (scheduled.length > 0) {
      const entry = state.dayEntries[dateStr];
      const allCompleted = scheduled.every(t => entry?.completions?.[t.id] === true);
      if (allCompleted) {
        perfectDaysCount++;
      }
    } else {
      // Days with no tasks scheduled (like Sunday with no workouts) count as perfect
      perfectDaysCount++;
    }
  }

  // Calculate Overall Completion Rate (Total task completions / Total expected tasks so far)
  let totalCompletions = 0;
  let totalExpected = 0;
  taskStatsList.forEach(s => {
    totalCompletions += s.completed;
    totalExpected += s.expectedSoFar;
  });
  const overallCompletionRate = totalExpected > 0 ? (totalCompletions / totalExpected) * 100 : 0;

  // Prepare heatmap cells
  // Create 90 grid cells corresponding to the 90 days.
  // Align by calendar days starting from startDate.
  const startDayOfWeek = new Date(state.startDate).getDay(); // 0 = Sun, 1 = Mon, ..., 6 = Sat
  const heatmapCells: { dayNum: number; dateStr: string; level: number; completed: number; scheduled: number }[] = [];

  for (let i = 0; i < 90; i++) {
    const checkDate = new Date(start);
    checkDate.setDate(start.getDate() + i);
    const dateStr = checkDate.toISOString().split('T')[0];
    
    const scheduled = state.tasks.filter(t => isTaskScheduled(t, dateStr));
    const entry = state.dayEntries[dateStr];
    const completed = scheduled.filter(t => entry?.completions?.[t.id] === true).length;
    
    let level = 0;
    if (scheduled.length > 0) {
      const ratio = completed / scheduled.length;
      if (ratio === 0) level = 0;
      else if (ratio <= 0.34) level = 1;
      else if (ratio <= 0.67) level = 2;
      else if (ratio < 1) level = 3;
      else level = 4; // Perfect day
    } else {
      // Rest day (e.g. Sunday) with no tasks scheduled.
      // If no tasks scheduled, let's treat it as neutral or if it's past, color it soft green if they logged diet,
      // or keep it level 0. Let's make it a unique rest-day tier if it is in the past!
      const isPast = getDaysDifference(dateStr, todayStr) >= 0;
      if (isPast) {
        // If they did diet clean or logged diet, it's 1. Otherwise neutral.
        level = entry?.dietClean ? 4 : 1; 
      }
    }
    
    heatmapCells.push({
      dayNum: i + 1,
      dateStr,
      level,
      completed,
      scheduled: scheduled.length
    });
  }

  // Group cells by columns (weeks).
  // A week has 7 cells (Sun to Sat).
  // First week is padded with nulls up to startDayOfWeek.
  const weeksGrid: (typeof heatmapCells[0] | null)[][] = [];
  let currentWeek: (typeof heatmapCells[0] | null)[] = Array(startDayOfWeek).fill(null);

  heatmapCells.forEach(cell => {
    currentWeek.push(cell);
    if (currentWeek.length === 7) {
      weeksGrid.push(currentWeek);
      currentWeek = [];
    }
  });

  if (currentWeek.length > 0) {
    while (currentWeek.length < 7) {
      currentWeek.push(null);
    }
    weeksGrid.push(currentWeek);
  }

  const getHeatmapColorClass = (level: number) => {
    switch (level) {
      case 1: return 'fill-zinc-200 dark:fill-emerald-950/40 border-emerald-950/20';
      case 2: return 'fill-emerald-500/30 dark:fill-emerald-800/60';
      case 3: return 'fill-emerald-500/60 dark:fill-emerald-600';
      case 4: return 'fill-emerald-500 dark:fill-emerald-400';
      default: return 'fill-zinc-100 dark:fill-zinc-900';
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="font-heading font-extrabold text-3xl md:text-4xl text-zinc-900 dark:text-white tracking-tight flex items-center gap-3">
          <BarChart3 className="text-emerald-500" />
          Analytics & Heatmap
        </h1>
        <p className="text-zinc-500 dark:text-zinc-400 mt-1">
          Review your 90-day progress, identify weak points, and check your habits' performance.
        </p>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Overall Completion Rate */}
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 shadow-sm flex items-center gap-6 relative overflow-hidden group">
          <div className="p-4 rounded-2xl bg-cyan-500/10 text-cyan-500">
            <TrendingUp size={32} />
          </div>
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">Completion Rate</span>
            <div className="flex items-baseline gap-1 mt-1">
              <span className="text-3xl font-heading font-extrabold text-zinc-850 dark:text-zinc-100">
                {overallCompletionRate.toFixed(1)}%
              </span>
            </div>
            <p className="text-[10px] text-zinc-400 dark:text-zinc-500 mt-0.5">Across all tracked habits so far</p>
          </div>
        </div>

        {/* Most Skipped Task */}
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 shadow-sm flex items-center gap-6 relative overflow-hidden group">
          <div className="p-4 rounded-2xl bg-rose-500/10 text-rose-500">
            <AlertCircle size={32} />
          </div>
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">Most Skipped Habit</span>
            <div className="flex items-baseline gap-1 mt-1">
              <span className="text-lg font-bold text-zinc-800 dark:text-zinc-100 truncate max-w-[180px] block">
                {mostSkipped ? mostSkipped.task.name : 'None! Perfect'}
              </span>
            </div>
            {mostSkipped ? (
              <p className="text-[10px] text-rose-500 dark:text-rose-400 font-bold mt-0.5">
                Skipped {mostSkipped.skips} {mostSkipped.skips === 1 ? 'time' : 'times'} so far
              </p>
            ) : (
              <p className="text-[10px] text-emerald-500 font-bold mt-0.5">Doing fantastic work!</p>
            )}
          </div>
        </div>

        {/* Perfect Days */}
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 shadow-sm flex items-center gap-6 relative overflow-hidden group">
          <div className="p-4 rounded-2xl bg-emerald-500/10 text-emerald-500">
            <Award size={32} />
          </div>
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">Perfect Execution Days</span>
            <div className="flex items-baseline gap-1 mt-1">
              <span className="text-3xl font-heading font-extrabold text-zinc-850 dark:text-zinc-100">
                {perfectDaysCount}
              </span>
              <span className="text-sm text-zinc-500">/ {totalTrackedDays} days</span>
            </div>
            <p className="text-[10px] text-zinc-400 dark:text-zinc-500 mt-0.5">Days with 100% completions</p>
          </div>
        </div>
      </div>

      {/* GitHub Heatmap Card */}
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 md:p-8 shadow-sm space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Calendar size={18} className="text-emerald-500" />
            <h2 className="font-heading font-extrabold text-xl text-zinc-950 dark:text-white">
              90-Day Protocol Heatmap
            </h2>
          </div>
          
          <div className="flex items-center gap-1.5 text-[10px] font-bold text-zinc-450 uppercase">
            <span>Less</span>
            <div className="w-2.5 h-2.5 rounded bg-zinc-100 dark:bg-zinc-900 border border-zinc-200/50 dark:border-zinc-800" />
            <div className="w-2.5 h-2.5 rounded bg-emerald-500/20 dark:bg-emerald-950/40" />
            <div className="w-2.5 h-2.5 rounded bg-emerald-500/40 dark:bg-emerald-800/60" />
            <div className="w-2.5 h-2.5 rounded bg-emerald-500/70 dark:bg-emerald-600" />
            <div className="w-2.5 h-2.5 rounded bg-emerald-500 dark:bg-emerald-400" />
            <span>More</span>
          </div>
        </div>

        {/* Heatmap Grid SVG Layout */}
        <div className="overflow-x-auto pb-4 scrollbar-thin">
          <div className="min-w-[700px] flex justify-center py-4">
            <svg width="780" height="120" className="overflow-visible">
              {/* Day names on left (Mon, Wed, Fri) */}
              <text x="15" y="32" className="text-[10px] font-bold fill-zinc-400 dark:fill-zinc-650" textAnchor="end">Mon</text>
              <text x="15" y="58" className="text-[10px] font-bold fill-zinc-400 dark:fill-zinc-650" textAnchor="end">Wed</text>
              <text x="15" y="84" className="text-[10px] font-bold fill-zinc-400 dark:fill-zinc-650" textAnchor="end">Fri</text>
              
              {/* Render Weeks (columns) */}
              {weeksGrid.map((week, colIdx) => (
                <g key={colIdx} transform={`translate(${28 + colIdx * 13}, 10)`}>
                  {week.map((cell, rowIdx) => {
                    if (!cell) return null;
                    const isToday = cell.dateStr === todayStr;
                    return (
                      <rect
                        key={rowIdx}
                        y={rowIdx * 13}
                        width="10.5"
                        height="10.5"
                        rx="2"
                        className={`stroke-transparent border hover:stroke-zinc-400 dark:hover:stroke-zinc-300 transition-all cursor-pointer ${getHeatmapColorClass(cell.level)} ${
                          isToday ? 'stroke-cyan-500! stroke-[1.5px] animate-pulse' : ''
                        }`}
                        onMouseEnter={() => setHoveredDay(cell)}
                        onMouseLeave={() => setHoveredDay(null)}
                      />
                    );
                  })}
                </g>
              ))}
            </svg>
          </div>
        </div>

        {/* Tooltip display */}
        <div className="h-10 flex items-center justify-center border border-zinc-100 dark:border-zinc-800/65 rounded-2xl bg-zinc-50/50 dark:bg-zinc-950/40 text-xs font-semibold">
          {hoveredDay ? (
            <div className="flex items-center gap-2 text-zinc-700 dark:text-zinc-300">
              <span className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-[10px] font-bold">
                Day {hoveredDay.dayNum}
              </span>
              <span>
                {new Date(hoveredDay.dateStr).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}:
              </span>
              <span className="font-extrabold text-zinc-900 dark:text-white">
                {hoveredDay.scheduled > 0 
                  ? `${hoveredDay.completed} of ${hoveredDay.scheduled} habits completed`
                  : 'Rest day / No tasks scheduled'
                }
              </span>
            </div>
          ) : (
            <span className="text-zinc-400 flex items-center gap-1.5">
              <Info size={14} />
              Hover over heatmap squares to inspect daily completion densities
            </span>
          )}
        </div>
      </div>

      {/* Task Performance Table */}
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 md:p-8 shadow-sm space-y-6">
        <div className="flex items-center gap-2">
          <CheckCircle size={18} className="text-emerald-500" />
          <h2 className="font-heading font-extrabold text-xl text-zinc-950 dark:text-white">
            Habit Breakdown & Streaks
          </h2>
        </div>

        <div className="overflow-x-auto scrollbar-thin">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-zinc-200 dark:border-zinc-800 text-[10px] font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-widest">
                <th className="pb-3 pr-4">Habit</th>
                <th className="pb-3 px-4">Completion Rate</th>
                <th className="pb-3 px-4">Target Days</th>
                <th className="pb-3 px-4">Current Streak</th>
                <th className="pb-3 px-4">Longest Streak</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800 text-sm font-semibold text-zinc-700 dark:text-zinc-300">
              {taskStatsList.map(({ task, completed, expectedSoFar, totalExpected90, currentStreak, longestStreak, completionRate }) => (
                <tr key={task.id} className="hover:bg-zinc-50/40 dark:hover:bg-zinc-900/45">
                  <td className="py-4 pr-4">
                    <span className="font-bold text-zinc-850 dark:text-zinc-150 block">{task.name}</span>
                    <span className="text-[10px] text-zinc-400 dark:text-zinc-500 uppercase tracking-wider block mt-0.5">{task.category}</span>
                  </td>
                  <td className="py-4 px-4">
                    <div className="flex items-center gap-3">
                      <span className="w-12 block font-bold text-zinc-850 dark:text-zinc-200">{completionRate.toFixed(0)}%</span>
                      <div className="w-24 bg-zinc-100 dark:bg-zinc-800 h-1.5 rounded-full overflow-hidden hidden sm:block">
                        <div 
                          className="bg-emerald-500 h-full rounded-full"
                          style={{ width: `${completionRate}%` }}
                        />
                      </div>
                    </div>
                  </td>
                  <td className="py-4 px-4 font-mono text-xs text-zinc-500 dark:text-zinc-450">
                    {completed} / {totalExpected90} <span className="text-[10px] text-zinc-400">({expectedSoFar} so far)</span>
                  </td>
                  <td className="py-4 px-4">
                    <div className="flex items-center gap-1 text-amber-500 font-bold font-mono text-xs">
                      <Flame size={14} className="fill-amber-500/10" />
                      {currentStreak}
                    </div>
                  </td>
                  <td className="py-4 px-4">
                    <div className="flex items-center gap-1 text-emerald-500 font-bold font-mono text-xs">
                      <Award size={14} />
                      {longestStreak}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
