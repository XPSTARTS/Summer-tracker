export interface Task {
  id: string;
  name: string;
  category: 'learning' | 'fitness' | 'grooming' | 'other';
  targetDuration: number; // in minutes
  frequency: 'daily' | 'weekly' | number[]; // number[] = days of week (0=Sun, 1=Mon, etc.)
  isDefault: boolean;
}

export interface DayEntry {
  date: string; // ISO format YYYY-MM-DD
  completions: Record<string, boolean>; // taskId -> completed
  journalWhat: string;
  journalMissed: string;
  dietClean: boolean;
  waterIntake: number; // in ml
  calorieIntake: number; // in kcal
}

export interface WorkoutDay {
  dayNumber: number; // 1-90
  type: 'upper' | 'lower' | 'cardio' | 'recovery';
  splitLabel: string; // e.g. "Upper Body", "Lower Body", "Cardio", "Active Recovery"
  exercises: string[];
  quote: string; // motivational quote specific to this split
}

export interface TrackerState {
  tasks: Task[];
  dayEntries: Record<string, DayEntry>; // date (YYYY-MM-DD) -> DayEntry
  startDate: string; // ISO format YYYY-MM-DD
  theme: 'light' | 'dark';
}

export type TrackerAction =
  | { type: 'ADD_TASK'; payload: Task }
  | { type: 'DELETE_TASK'; payload: string } // taskId
  | { type: 'TOGGLE_TASK_COMPLETION'; payload: { date: string; taskId: string } }
  | { type: 'UPDATE_DIET_AND_HEALTH'; payload: { date: string; dietClean?: boolean; waterIntake?: number; calorieIntake?: number } }
  | { type: 'SAVE_JOURNAL'; payload: { date: string; journalWhat: string; journalMissed: string } }
  | { type: 'TOGGLE_THEME' }
  | { type: 'SET_START_DATE'; payload: string }
  | { type: 'RESTART_PROTOCOL'; payload: string }; // payload = new start date
