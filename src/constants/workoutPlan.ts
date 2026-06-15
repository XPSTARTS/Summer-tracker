import type { WorkoutDay } from '../types';

// 7-day repeating split:
// Slot 0 → Upper Body
// Slot 1 → Lower Body
// Slot 2 → Cardio
// Slot 3 → Upper Body
// Slot 4 → Lower Body
// Slot 5 → Cardio
// Slot 6 → Rest / Active Recovery

const UPPER_QUOTES = [
  'Push harder than yesterday if you want a different tomorrow.',
  'Your upper body is a statement. Make it loud.',
  'Every push-up is a vote for the person you want to become.',
  'Chest, shoulders, triceps — build them one rep at a time.',
  'Strength is not given. It is earned, set by set.',
  'The body achieves what the mind believes. Push up.',
];

const LOWER_QUOTES = [
  'Strong legs carry you further than motivation ever will.',
  'Squats today, mountains tomorrow.',
  'Your foundation determines your ceiling. Build it well.',
  'Leg day is every day for those who want to stand tall.',
  'Don\'t skip the base. Champions are built from the ground up.',
  'Power starts from the ground — train your roots.',
];

const CARDIO_QUOTES = [
  'Run towards the best version of yourself.',
  'Cardio is the engine. Keep it running.',
  'When your lungs burn, your fat burns too.',
  'Endurance is not a gift. It is built breath by breath.',
  'Your heart gets stronger every time you push through.',
  'Move fast. Stay hungry. Never quit.',
];

const RECOVERY_QUOTES = [
  'Rest is not giving up — it is gearing up.',
  'Recovery is where growth actually happens.',
  'Your muscles grow in rest. Honor it.',
  'Stillness is not laziness. It is strategy.',
  'Take a breath. You earned it. Come back stronger.',
  'A champion rests as hard as they train.',
];

// Exercises per split type (3-4 recommendations each)
const UPPER_FOUNDATION = [
  'Push-ups — 3 sets of 10 reps',
  'Pike Push-ups (shoulders) — 3 sets of 8 reps',
  'Tricep Dips on chair — 3 sets of 12 reps',
  'Plank Shoulder Taps — 3 sets of 12 taps',
];

const UPPER_OVERLOAD = [
  'Wide Push-ups — 3 sets of 14 reps',
  'Diamond Push-ups (triceps) — 3 sets of 10 reps',
  'Pike Push-ups — 3 sets of 12 reps',
  'Decline Push-ups (feet elevated) — 3 sets of 10 reps',
];

const UPPER_ELITE = [
  'Archer Push-ups — 3 sets of 6 per side',
  'Clap Push-ups — 4 sets of 8 reps',
  'Pseudo Planche Hold — 3 sets of 20 seconds',
  'Close-grip Push-ups (slow 3s negative) — 3 sets of 10 reps',
];

const LOWER_FOUNDATION = [
  'Air Squats — 3 sets of 15 reps',
  'Glute Bridges — 3 sets of 15 reps',
  'Reverse Lunges — 3 sets of 10 reps per leg',
  'Calf Raises — 3 sets of 20 reps',
];

const LOWER_OVERLOAD = [
  'Jump Squats — 3 sets of 12 reps',
  'Single-Leg Glute Bridges — 3 sets of 12 per leg',
  'Bulgarian Split Squats — 3 sets of 10 per leg',
  'Wall Sit — 3 sets of 45 seconds',
];

const LOWER_ELITE = [
  'Assisted Pistol Squats — 3 sets of 8 per leg',
  'Plyometric Lunges — 4 sets of 10 reps',
  'Nordic Hamstring Curls — 3 sets of 6 reps',
  'Single-leg Calf Raises — 3 sets of 20 per leg',
];

const CARDIO_FOUNDATION = [
  'Steady-pace jog — 20 minutes',
  'Jumping Jacks — 3 sets of 20 reps',
  'High Knees — 3 sets of 30 seconds',
  'Burpees — 3 sets of 8 reps',
];

const CARDIO_OVERLOAD = [
  'Interval run: 1 min fast / 1 min walk — 20 minutes',
  'Mountain Climbers — 3 sets of 25 reps',
  'Burpees — 3 sets of 12 reps',
  'Jumping Jacks — 3 sets of 25 reps',
];

const CARDIO_ELITE = [
  'HIIT sprints: 30s sprint / 30s rest — 8 rounds',
  'Burpees — 4 sets of 15 reps',
  'Mountain Climbers (fast pace) — 4 sets of 30 reps',
  'Hollow Body Hold — 3 sets of 45 seconds',
];

const RECOVERY_FOUNDATION = [
  'Full-body static stretch — 10 minutes',
  'Deep breathing / box breathing — 5 minutes',
  'Light walk — 15 minutes',
];

const RECOVERY_OVERLOAD = [
  'Yoga flow for mobility — 15 minutes',
  'Hip & spine mobility exercises — 10 minutes',
  'Box breathing (4-4-4-4) — 5 minutes',
];

const RECOVERY_ELITE = [
  'Foam rolling / massage — 15 minutes',
  'Deep static stretching — 15 minutes',
  'Guided mindfulness or meditation — 10 minutes',
];

export const generateWorkoutPlan = (): WorkoutDay[] => {
  const plan: WorkoutDay[] = [];

  for (let day = 1; day <= 90; day++) {
    const slot = (day - 1) % 7; // 0-6 within 7-day cycle

    let tier: 'foundation' | 'overload' | 'elite';
    if (day <= 30) {
      tier = 'foundation';
    } else if (day <= 60) {
      tier = 'overload';
    } else {
      tier = 'elite';
    }

    // Quote index cycles through the per-split quote arrays
    const quoteIdx = Math.floor((day - 1) / 7) % 6;

    let type: WorkoutDay['type'];
    let splitLabel: string;
    let exercises: string[];
    let quote: string;

    if (slot === 0 || slot === 3) {
      // Upper Body days
      type = 'upper';
      splitLabel = 'Upper Body';
      quote = UPPER_QUOTES[quoteIdx];
      exercises =
        tier === 'foundation' ? UPPER_FOUNDATION
          : tier === 'overload' ? UPPER_OVERLOAD
            : UPPER_ELITE;

    } else if (slot === 1 || slot === 4) {
      // Lower Body days
      type = 'lower';
      splitLabel = 'Lower Body';
      quote = LOWER_QUOTES[quoteIdx];
      exercises =
        tier === 'foundation' ? LOWER_FOUNDATION
          : tier === 'overload' ? LOWER_OVERLOAD
            : LOWER_ELITE;

    } else if (slot === 2 || slot === 5) {
      // Cardio days
      type = 'cardio';
      splitLabel = 'Cardio';
      quote = CARDIO_QUOTES[quoteIdx];
      exercises =
        tier === 'foundation' ? CARDIO_FOUNDATION
          : tier === 'overload' ? CARDIO_OVERLOAD
            : CARDIO_ELITE;

    } else {
      // Rest day (slot === 6)
      type = 'recovery';
      splitLabel = 'Rest & Recovery';
      quote = RECOVERY_QUOTES[quoteIdx];
      exercises =
        tier === 'foundation' ? RECOVERY_FOUNDATION
          : tier === 'overload' ? RECOVERY_OVERLOAD
            : RECOVERY_ELITE;
    }

    plan.push({ dayNumber: day, type, splitLabel, exercises, quote });
  }

  return plan;
};

export const WORKOUT_PLAN = generateWorkoutPlan();
