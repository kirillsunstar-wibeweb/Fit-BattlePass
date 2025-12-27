import { ExerciseBase } from './types';

// Equipment: 2x9kg, 2x2kg, Treadmill (10km/h)
// Goal: Lose belly fat (Cardio + Core focus)
// Difficulty: Novice / Beginner

export const EXERCISE_DATABASE: { primary: ExerciseBase; alternative: ExerciseBase }[] = [
  {
    primary: {
      id: 'ex_1_p',
      name: 'Быстрая ходьба (Дорожка)',
      muscleGroup: 'Cardio',
      baseReps: 10, // Reduced from 15
      unit: 'mins',
      caloriesPerUnit: 8, 
    },
    alternative: {
      id: 'ex_1_a',
      name: 'Ходьба на месте',
      muscleGroup: 'Cardio',
      baseReps: 10,
      unit: 'mins',
      caloriesPerUnit: 6,
    },
  },
  {
    primary: {
      id: 'ex_2_p',
      name: 'Русские скручивания (2кг)',
      muscleGroup: 'Core',
      baseReps: 20, // Reduced from 30
      unit: 'reps',
      caloriesPerUnit: 0.5,
    },
    alternative: {
      id: 'ex_2_a',
      name: 'Скручивания на полу',
      muscleGroup: 'Core',
      baseReps: 20, // Reduced from 40
      unit: 'reps',
      caloriesPerUnit: 0.4,
    },
  },
  {
    primary: {
      id: 'ex_3_p',
      name: 'Приседания с гантелей (2-9кг)',
      muscleGroup: 'Legs',
      baseReps: 15, // Reduced from 20
      unit: 'reps',
      caloriesPerUnit: 1.0,
    },
    alternative: {
      id: 'ex_3_a',
      name: 'Приседания (Свой вес)',
      muscleGroup: 'Legs',
      baseReps: 15,
      unit: 'reps',
      caloriesPerUnit: 0.6,
    },
  },
  {
    primary: {
      id: 'ex_4_p',
      name: 'Жим гантелей стоя (2кг)',
      muscleGroup: 'Arms',
      baseReps: 10, // Reduced reps
      unit: 'reps',
      caloriesPerUnit: 1.0,
    },
    alternative: {
      id: 'ex_4_a',
      name: 'Отжимания с колен',
      muscleGroup: 'Arms',
      baseReps: 10,
      unit: 'reps',
      caloriesPerUnit: 0.8,
    },
  },
  {
    primary: {
      id: 'ex_5_p',
      name: 'Планка (Касание плеч)',
      muscleGroup: 'Core',
      baseReps: 20,
      unit: 'reps',
      caloriesPerUnit: 0.5,
    },
    alternative: {
      id: 'ex_5_a',
      name: 'Альпинист (Медленно)',
      muscleGroup: 'Core',
      baseReps: 20,
      unit: 'reps',
      caloriesPerUnit: 0.5,
    },
  },
];

export const LEVEL_THRESHOLDS = [0, 500, 1200, 2500, 4000, 6000, 8500, 11500, 15000, 20000]; 

export const BATTLE_PASS_LEVELS = [
  { level: 1, reward: "Новичок", type: "title" },
  { level: 2, reward: "Эмодзи Огня", type: "item" },
  { level: 3, reward: "Бронзовая Гантеля", type: "item" },
  { level: 4, reward: "Титан (Титул)", type: "title" },
  { level: 5, reward: "Чит-мил билет", type: "consumable" },
  { level: 6, reward: "Серебрянная Гантеля", type: "item" },
  { level: 7, reward: "Машина (Титул)", type: "title" },
  { level: 8, reward: "Золотая Гантеля", type: "item" },
  { level: 9, reward: "Неудержимый (Титул)", type: "title" },
  { level: 10, reward: "Скин приложения", type: "skin" },
];