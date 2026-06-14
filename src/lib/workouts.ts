import {
  collection,
  doc,
  getDocs,
  getDoc,
  setDoc,
  updateDoc,
  query,
  where,
  onSnapshot,
  type Unsubscribe,
} from 'firebase/firestore';
import { db } from './firebase';
import type { Workout, WorkoutSession } from '../types';

const WORKOUTS = 'workouts';
const SESSIONS = 'workoutSessions';

export async function createWorkout(workout: Workout): Promise<void> {
  await setDoc(doc(db, WORKOUTS, workout.id), workout);
}

export async function updateWorkout(id: string, data: Partial<Workout>): Promise<void> {
  await updateDoc(doc(db, WORKOUTS, id), data as Record<string, unknown>);
}

export async function getWorkoutsForTrainee(traineeId: string): Promise<Workout[]> {
  const q = query(collection(db, WORKOUTS), where('traineeId', '==', traineeId));
  const snap = await getDocs(q);
  return snap.docs.map((d) => d.data() as Workout);
}

export async function getWorkoutsForTrainer(trainerId: string): Promise<Workout[]> {
  const q = query(collection(db, WORKOUTS), where('trainerId', '==', trainerId));
  const snap = await getDocs(q);
  return snap.docs.map((d) => d.data() as Workout);
}

export function subscribeToTraineeWorkouts(
  traineeId: string,
  callback: (workouts: Workout[]) => void
): Unsubscribe {
  const q = query(collection(db, WORKOUTS), where('traineeId', '==', traineeId));
  return onSnapshot(q, (snap) => {
    callback(snap.docs.map((d) => d.data() as Workout));
  });
}

export async function createSession(session: WorkoutSession): Promise<void> {
  await setDoc(doc(db, SESSIONS, session.id), session);
}

export async function updateSession(
  id: string,
  data: Partial<WorkoutSession>
): Promise<void> {
  await updateDoc(doc(db, SESSIONS, id), data as Record<string, unknown>);
}

export async function getSessionsForTrainee(traineeId: string): Promise<WorkoutSession[]> {
  const q = query(collection(db, SESSIONS), where('traineeId', '==', traineeId));
  const snap = await getDocs(q);
  return snap.docs.map((d) => d.data() as WorkoutSession);
}

export async function getSessionsForWorkout(workoutId: string): Promise<WorkoutSession[]> {
  const q = query(collection(db, SESSIONS), where('workoutId', '==', workoutId));
  const snap = await getDocs(q);
  return snap.docs.map((d) => d.data() as WorkoutSession);
}
