import React, { createContext, useContext, useReducer, useEffect } from 'react';
import type { Task, WorkoutDay, TrackerState, TrackerAction } from '../types';
import { WORKOUT_PLAN } from '../constants/workoutPlan';

const LOCAL_STORAGE_KEY = 'summer-tracker-v1';

export const DEFAULT_TASKS: Task[] = [
  {
    id: 'default-learning',
    name: 'Daily Learning / Skill Development',
    category: 'learning',
    targetDuration: 60,
    frequency: 'daily',
    isDefault: true
  },
  {
    id: 'default-reading',
    name: 'Read / Study',
    category: 'learning',
    targetDuration: 30,
    frequency: 'daily',
    isDefault: true
  },
  {
    id: 'default-side-project',
    name: 'Personal Project Work',
    category: 'learning',
    targetDuration: 60,
    frequency: [1, 2, 3, 4, 5], // Mon–Fri
    isDefault: true
  },
  {
    id: 'default-workout',
    name: 'Home Workout',
    category: 'fitness',
    targetDuration: 30,
    frequency: [1, 2, 3, 4, 5, 6], // Mon–Sat (skip Sunday)
    isDefault: true
  },
  {
    id: 'default-diet',
    name: 'Diet (Eat Clean)',
    category: 'fitness',
    targetDuration: 0,
    frequency: 'daily',
    isDefault: true
  },
  {
    id: 'default-grooming',
    name: 'Grooming Routine',
    category: 'grooming',
    targetDuration: 15,
    frequency: [1, 3, 5], // Mon / Wed / Fri
    isDefault: true
  }
];


export const getTodayDateString = (): string => {
  const tzoffset = (new Date()).getTimezoneOffset() * 60000; //offset in milliseconds
  const localISOTime = (new Date(Date.now() - tzoffset)).toISOString().slice(0, 10);
  return localISOTime;
};

export const getDaysDifference = (startStr: string, endStr: string): number => {
  const start = new Date(startStr);
  const end = new Date(endStr);
  start.setHours(0, 0, 0, 0);
  end.setHours(0, 0, 0, 0);
  const diffTime = end.getTime() - start.getTime();
  return Math.floor(diffTime / (1000 * 60 * 60 * 24));
};

export const isTaskScheduled = (task: Task, dateStr: string): boolean => {
  const date = new Date(dateStr);
  const dayOfWeek = date.getDay(); // 0 = Sun, 1 = Mon, ..., 6 = Sat
  
  if (task.frequency === 'daily') {
    return true;
  }
  if (task.frequency === 'weekly') {
    return dayOfWeek === 6; // Saturday by default for weekly
  }
  if (Array.isArray(task.frequency)) {
    return task.frequency.includes(dayOfWeek);
  }
  return false;
};

// Streak calculations
export const calculateStreaks = (state: TrackerState): { currentStreak: number; longestStreak: number } => {
  const start = new Date(state.startDate);
  const today = new Date(getTodayDateString());
  start.setHours(0, 0, 0, 0);
  today.setHours(0, 0, 0, 0);
  
  if (today < start) {
    return { currentStreak: 0, longestStreak: 0 };
  }
  
  const totalDays = getDaysDifference(state.startDate, getTodayDateString()) + 1;
  
  let longestStreak = 0;
  let tempStreak = 0;
  
  for (let i = 0; i < totalDays; i++) {
    const checkDate = new Date(start);
    checkDate.setDate(start.getDate() + i);
    const dateStr = checkDate.toISOString().split('T')[0];
    
    const scheduled = state.tasks.filter(t => isTaskScheduled(t, dateStr));
    if (scheduled.length === 0) {
      // Skip day but maintain streak count (e.g. Sundays with no grooming/workout)
      tempStreak++;
      continue;
    }
    
    const entry = state.dayEntries[dateStr];
    const allCompleted = scheduled.every(t => entry?.completions?.[t.id] === true);
    
    if (allCompleted) {
      tempStreak++;
    } else {
      // If today is not fully completed yet, don't break the streak yet.
      if (i === totalDays - 1) {
        // Today is incomplete, keep the streak up to yesterday
      } else {
        if (tempStreak > longestStreak) {
          longestStreak = tempStreak;
        }
        tempStreak = 0;
      }
    }
  }
  
  if (tempStreak > longestStreak) {
    longestStreak = tempStreak;
  }
  
  return {
    currentStreak: tempStreak,
    longestStreak
  };
};

export const calculateTaskStreaks = (
  state: TrackerState,
  taskId: string
): { currentStreak: number; longestStreak: number } => {
  const task = state.tasks.find(t => t.id === taskId);
  if (!task) return { currentStreak: 0, longestStreak: 0 };
  
  const start = new Date(state.startDate);
  const today = new Date(getTodayDateString());
  start.setHours(0, 0, 0, 0);
  today.setHours(0, 0, 0, 0);
  
  if (today < start) {
    return { currentStreak: 0, longestStreak: 0 };
  }
  
  const totalDays = getDaysDifference(state.startDate, getTodayDateString()) + 1;
  const scheduledDates: string[] = [];
  
  for (let i = 0; i < totalDays; i++) {
    const checkDate = new Date(start);
    checkDate.setDate(start.getDate() + i);
    const dateStr = checkDate.toISOString().split('T')[0];
    if (isTaskScheduled(task, dateStr)) {
      scheduledDates.push(dateStr);
    }
  }
  
  if (scheduledDates.length === 0) {
    return { currentStreak: 0, longestStreak: 0 };
  }
  
  let longestStreak = 0;
  let tempStreak = 0;
  
  for (let i = 0; i < scheduledDates.length; i++) {
    const dateStr = scheduledDates[i];
    const isCompleted = state.dayEntries[dateStr]?.completions?.[taskId] === true;
    
    if (isCompleted) {
      tempStreak++;
    } else {
      if (i === scheduledDates.length - 1 && dateStr === getTodayDateString()) {
        // Today is not completed yet, keep active streak
      } else {
        if (tempStreak > longestStreak) {
          longestStreak = tempStreak;
        }
        tempStreak = 0;
      }
    }
  }
  
  if (tempStreak > longestStreak) {
    longestStreak = tempStreak;
  }
  
  return {
    currentStreak: tempStreak,
    longestStreak
  };
};

const trackerReducer = (state: TrackerState, action: TrackerAction): TrackerState => {
  switch (action.type) {
    case 'ADD_TASK':
      return {
        ...state,
        tasks: [...state.tasks, action.payload]
      };
      
    case 'DELETE_TASK':
      // Cannot delete default tasks
      return {
        ...state,
        tasks: state.tasks.filter(t => t.id !== action.payload || t.isDefault)
      };
      
    case 'TOGGLE_TASK_COMPLETION': {
      const { date, taskId } = action.payload;
      const currentEntry = state.dayEntries[date] || {
        date,
        completions: {},
        journalWhat: '',
        journalMissed: '',
        dietClean: false,
        waterIntake: 0,
        calorieIntake: 0
      };
      
      const updatedCompletions = {
        ...currentEntry.completions,
        [taskId]: !currentEntry.completions[taskId]
      };
      
      return {
        ...state,
        dayEntries: {
          ...state.dayEntries,
          [date]: {
            ...currentEntry,
            completions: updatedCompletions
          }
        }
      };
    }
    
    case 'UPDATE_DIET_AND_HEALTH': {
      const { date, dietClean, waterIntake, calorieIntake } = action.payload;
      const currentEntry = state.dayEntries[date] || {
        date,
        completions: {},
        journalWhat: '',
        journalMissed: '',
        dietClean: false,
        waterIntake: 0,
        calorieIntake: 0
      };
      
      return {
        ...state,
        dayEntries: {
          ...state.dayEntries,
          [date]: {
            ...currentEntry,
            dietClean: dietClean !== undefined ? dietClean : currentEntry.dietClean,
            waterIntake: waterIntake !== undefined ? waterIntake : currentEntry.waterIntake,
            calorieIntake: calorieIntake !== undefined ? calorieIntake : currentEntry.calorieIntake
          }
        }
      };
    }
    
    case 'SAVE_JOURNAL': {
      const { date, journalWhat, journalMissed } = action.payload;
      const currentEntry = state.dayEntries[date] || {
        date,
        completions: {},
        journalWhat: '',
        journalMissed: '',
        dietClean: false,
        waterIntake: 0,
        calorieIntake: 0
      };
      
      return {
        ...state,
        dayEntries: {
          ...state.dayEntries,
          [date]: {
            ...currentEntry,
            journalWhat,
            journalMissed
          }
        }
      };
    }
    
    case 'TOGGLE_THEME':
      return {
        ...state,
        theme: state.theme === 'light' ? 'dark' : 'light'
      };
    case 'SET_START_DATE':
      return {
        ...state,
        startDate: action.payload
      };
    case 'RESTART_PROTOCOL':
      return {
        ...state,
        startDate: action.payload,
        dayEntries: {}
      };
      
    default:
      return state;
  }
};

const getInitialState = (): TrackerState => {
  const stored = localStorage.getItem(LOCAL_STORAGE_KEY);
  if (stored) {
    try {
      const parsed = JSON.parse(stored);
      if (parsed.tasks && parsed.dayEntries && parsed.startDate) {
        return parsed;
      }
    } catch (e) {
      console.error('Failed to parse localStorage tracker state', e);
    }
  }
  
  const today = getTodayDateString();
  const state: TrackerState = {
    tasks: DEFAULT_TASKS,
    dayEntries: {},
    startDate: today,
    theme: 'dark'
  };
  localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(state));
  return state;
};

interface TrackerContextType {
  state: TrackerState;
  dispatch: React.Dispatch<TrackerAction>;
  getWorkoutForDate: (dateStr: string) => WorkoutDay;
  getWorkoutDayNumber: (dateStr: string) => number;
}

const TrackerContext = createContext<TrackerContextType | undefined>(undefined);

export const TrackerProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(trackerReducer, null, getInitialState);
  
  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(state));
    // Set theme class on document element
    if (state.theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [state]);
  
  const getWorkoutDayNumber = (dateStr: string): number => {
    return getDaysDifference(state.startDate, dateStr) + 1;
  };
  
  const getWorkoutForDate = (dateStr: string): WorkoutDay => {
    const dayNum = getWorkoutDayNumber(dateStr);
    if (dayNum < 1) {
      return {
        ...WORKOUT_PLAN[0],
        dayNumber: dayNum
      };
    }
    if (dayNum > 90) {
      return {
        dayNumber: dayNum,
        type: 'recovery',
        splitLabel: 'Active Recovery',
        quote: 'You have completed the 90-day protocol. Now rest, reflect, and plan what\'s next.',
        exercises: [
          'Congratulations! You have completed the 90-day Summer Growth Protocol.',
          'Focus on full body mobility stretching.',
          'Celebrate your consistency and plan your next fitness journey.'
        ]
      };
    }
    return WORKOUT_PLAN[dayNum - 1];
  };
  
  return (
    <TrackerContext.Provider value={{ state, dispatch, getWorkoutForDate, getWorkoutDayNumber }}>
      {children}
    </TrackerContext.Provider>
  );
};

export const useTracker = (): TrackerContextType => {
  const context = useContext(TrackerContext);
  if (!context) {
    throw new Error('useTracker must be used within a TrackerProvider');
  }
  return context;
};
