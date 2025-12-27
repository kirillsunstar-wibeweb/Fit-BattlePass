export interface ExerciseBase {
  id: string;
  name: string;
  muscleGroup: 'Core' | 'Legs' | 'Arms' | 'Chest' | 'Cardio';
  baseReps: number;
  unit: 'reps' | 'mins' | 'km';
  caloriesPerUnit: number; // Approx
}

export interface Quest {
  id: string;
  primary: ExerciseBase; // With equipment
  alternative: ExerciseBase; // Bodyweight
  isCompleted: boolean;
}

export interface UserState {
  level: number;
  xp: number;
  streak: number;
  difficultyMultiplier: number;
  lastCompletedDate: string | null; // ISO Date string YYYY-MM-DD
  history: DayRecord[];
  currentWeekPerfectDays: number; // Count of 5/5 days this week
  daysSinceWeeklyReset: number; // 0-6
}

export interface DayRecord {
  date: string;
  questsCompleted: number; // 0-5
  totalQuests: number;
  caloriesBurned: number;
  rewardClaimed: boolean;
}

export enum GameState {
  IDLE = 'IDLE',
  LOADING_REWARD = 'LOADING_REWARD',
  SHOW_REWARD = 'SHOW_REWARD',
}