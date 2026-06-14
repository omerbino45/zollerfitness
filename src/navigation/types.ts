import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { Workout, WorkoutSession } from '../types';

export type AuthStackParamList = {
  Login: undefined;
  NewUser: { name: string };
};

export type TraineeTabParamList = {
  TraineeWorkouts: undefined;
  TraineeProfile: undefined;
};

export type TraineeStackParamList = {
  TraineeTabs: undefined;
  WorkoutDetail: { workout: Workout };
  ActiveWorkout: { workout: Workout };
  WorkoutHistory: undefined;
};

export type TrainerTabParamList = {
  TrainerDashboard: undefined;
  TrainerProfile: undefined;
};

export type TrainerStackParamList = {
  TrainerTabs: undefined;
  TraineeDetail: { traineeId: string };
  CreateWorkout: { traineeId: string };
  WorkoutSessionHistory: { workoutId: string; workoutName: string };
  ExerciseLibrary: undefined;
  AddTrainee: undefined;
};

export type RootStackParamList = {
  Auth: undefined;
  TraineeApp: undefined;
  TrainerApp: undefined;
};
