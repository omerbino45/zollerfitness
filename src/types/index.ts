export type Goal =
  | 'fat_loss'
  | 'build_muscle'
  | 'increase_strength'
  | 'improve_endurance'
  | 'maintain_fitness'
  | 'improve_flexibility'
  | 'athletic_performance'
  | 'rehabilitation';

export const GOAL_LABELS: Record<Goal, string> = {
  fat_loss: 'Fat Loss',
  build_muscle: 'Build Muscle',
  increase_strength: 'Increase Strength',
  improve_endurance: 'Improve Endurance',
  maintain_fitness: 'Maintain Fitness',
  improve_flexibility: 'Improve Flexibility',
  athletic_performance: 'Athletic Performance',
  rehabilitation: 'Rehabilitation',
};

export interface Trainer {
  id: string;
  name: string;
  role: 'trainer';
  traineeIds: string[];
  createdAt: string;
}

export interface Trainee {
  id: string;
  name: string;
  role: 'trainee';
  age: number;
  weightKg: number;
  heightCm: number;
  goals: Goal[];
  trainerId?: string;
  createdAt: string;
}

export type AppUser = Trainer | Trainee;

export const EXERCISE_LIBRARY: string[] = [
  'Barbell Squat',
  'Deadlift',
  'Bench Press',
  'Overhead Press',
  'Pull-Up / Chin-Up',
  'Barbell Row',
  'Dumbbell Curl',
  'Tricep Pushdown',
  'Leg Press',
  'Lat Pulldown',
  'Dumbbell Shoulder Press',
  'Lunges',
  'Romanian Deadlift',
  'Cable Row',
  'Plank',
];

export interface ExerciseLibraryItem {
  id: string;
  name: string;
  trainerId: string;
}

export interface PlannedSet {
  setNumber: number;
  targetReps: number;
  targetWeightKg: number;
}

export interface PlannedExercise {
  id: string;
  exerciseName: string;
  order: number;
  sets: PlannedSet[];
}

export interface Workout {
  id: string;
  trainerId: string;
  traineeId: string;
  name: string;
  scheduledDate?: string;
  exercises: PlannedExercise[];
  createdAt: string;
  status: 'planned' | 'active' | 'completed';
}

export interface SetLog {
  setNumber: number;
  targetReps: number;
  actualReps?: number;
  weightKg: number;
  completed: boolean;
  completedAt?: string;
}

export interface ExerciseLog {
  plannedExerciseId: string;
  exerciseName: string;
  order: number;
  sets: SetLog[];
  difficultyRating?: number;
  completed: boolean;
}

export interface WorkoutSession {
  id: string;
  workoutId: string;
  traineeId: string;
  exercises: ExerciseLog[];
  startedAt: string;
  completedAt?: string;
  feedbackText?: string;
  status: 'active' | 'completed' | 'abandoned';
}
