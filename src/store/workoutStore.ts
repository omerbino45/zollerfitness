import { create } from 'zustand';
import type { Workout, WorkoutSession } from '../types';

interface WorkoutState {
  workouts: Workout[];
  activeSession: WorkoutSession | null;
  setWorkouts: (workouts: Workout[]) => void;
  setActiveSession: (session: WorkoutSession | null) => void;
  updateActiveSession: (updater: (s: WorkoutSession) => WorkoutSession) => void;
}

export const useWorkoutStore = create<WorkoutState>((set) => ({
  workouts: [],
  activeSession: null,
  setWorkouts: (workouts) => set({ workouts }),
  setActiveSession: (session) => set({ activeSession: session }),
  updateActiveSession: (updater) =>
    set((state) => ({
      activeSession: state.activeSession ? updater(state.activeSession) : null,
    })),
}));
