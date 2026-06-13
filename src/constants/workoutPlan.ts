import type { WorkoutDay } from '../types';

export const generateWorkoutPlan = (): WorkoutDay[] => {
  const plan: WorkoutDay[] = [];
  
  for (let day = 1; day <= 90; day++) {
    // We assume Day 1 is Monday.
    // 0 = Monday, 1 = Tuesday, 2 = Wednesday, 3 = Thursday, 4 = Friday, 5 = Saturday, 6 = Sunday
    const dayOfWeekIndex = (day - 1) % 7; 
    let type: WorkoutDay['type'];
    let exercises: string[] = [];
    
    // Determine progressive overload tier
    let tier: 'foundation' | 'overload' | 'elite';
    if (day <= 30) {
      tier = 'foundation';
    } else if (day <= 60) {
      tier = 'overload';
    } else {
      tier = 'elite';
    }
    
    // Generate exercises based on type and overload tier
    if (dayOfWeekIndex === 0 || dayOfWeekIndex === 3) {
      type = 'cardio';
      if (tier === 'foundation') {
        exercises = [
          'Steady Pace Jog: 20 minutes',
          'Jumping Jacks: 3 sets of 15',
          'High Knees: 3 sets of 15 per leg',
          'Plank Hold: 3 sets of 30 seconds'
        ];
      } else if (tier === 'overload') {
        exercises = [
          'Steady Pace Jog: 24 minutes (+20% duration)',
          'Jumping Jacks: 3 sets of 18 (+20% volume)',
          'High Knees: 3 sets of 18 per leg (+20% volume)',
          'Plank Hold: 3 sets of 36 seconds (+20% duration)'
        ];
      } else {
        exercises = [
          'HIIT Sprint Interval Run: 8 rounds (30s sprint / 30s walk)',
          'Burpees: 4 sets of 12 (Elite cardio/strength)',
          'Mountain Climbers (Fast pace): 4 sets of 25',
          'Hollow Body Hold: 3 sets of 45 seconds'
        ];
      }
    } else if (dayOfWeekIndex === 1 || dayOfWeekIndex === 4) {
      type = 'push';
      if (tier === 'foundation') {
        exercises = [
          'Standard Pushups: 3 sets of 10',
          'Pike Pushups (Shoulders): 3 sets of 8',
          'Bench Dips: 3 sets of 12',
          'Plank Shoulder Taps: 3 sets of 12'
        ];
      } else if (tier === 'overload') {
        exercises = [
          'Standard Pushups: 3 sets of 12 (+20% volume)',
          'Pike Pushups: 3 sets of 10 (+20% volume)',
          'Bench Dips: 3 sets of 15 (+20% volume)',
          'Plank Shoulder Taps: 3 sets of 15 (+20% volume)'
        ];
      } else {
        exercises = [
          'Decline Pushups (Feet elevated): 4 sets of 10',
          'Archer Pushups: 3 sets of 6 per side (Chest overload)',
          'Diamond Pushups (Triceps focus): 3 sets of 12',
          'Pike Pushups (Slow 3s negatives): 3 sets of 8'
        ];
      }
    } else if (dayOfWeekIndex === 2 || dayOfWeekIndex === 5) {
      type = 'pull-lower';
      if (tier === 'foundation') {
        exercises = [
          'Air Squats: 3 sets of 15',
          'Doorframe Rows (or Pullups if available): 3 sets of 8',
          'Glute Bridges: 3 sets of 15',
          'Bodyweight Lunges: 3 sets of 10 per leg'
        ];
      } else if (tier === 'overload') {
        exercises = [
          'Air Squats: 3 sets of 18 (+20% volume)',
          'Doorframe Rows / Pullups: 3 sets of 10 (+20% volume)',
          'Glute Bridges: 3 sets of 18 (+20% volume)',
          'Bodyweight Lunges: 3 sets of 12 per leg (+20% volume)'
        ];
      } else {
        exercises = [
          'Assisted Pistol Squats: 3 sets of 8 per leg (Leg power)',
          'Towel Pullups / Bed-sheet Rows: 3 sets of 8 (Grip & pull strength)',
          'Single-Leg Glute Bridges: 3 sets of 12 per leg (Glute activation)',
          'Bulgarian Split Squats: 3 sets of 10 per leg'
        ];
      }
    } else {
      type = 'recovery';
      if (tier === 'foundation') {
        exercises = [
          'Upper Body Static Stretching: 8 minutes',
          'Lower Body Static Stretching: 8 minutes',
          'Diaphragmatic Breathing: 5 minutes'
        ];
      } else if (tier === 'overload') {
        exercises = [
          'Active Yoga Flow for Flexibility: 15 minutes',
          'Hip & Spine Mobility Exercises: 10 minutes',
          'Box Breathing (4-4-4-4 rhythm): 5 minutes'
        ];
      } else {
        exercises = [
          'Full Body Foam Rolling / Tennis Ball Massage: 15 minutes',
          'Deep Static Stretching Routine: 15 minutes',
          'Guided Mindfulness Meditation: 10 minutes'
        ];
      }
    }
    
    plan.push({
      dayNumber: day,
      type,
      exercises
    });
  }
  
  return plan;
};

export const WORKOUT_PLAN = generateWorkoutPlan();
