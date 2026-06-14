import {
  collection,
  doc,
  getDocs,
  getDoc,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { db } from './firebase';
import type { AppUser, Trainee, Trainer } from '../types';

const USERS = 'users';

export async function getAllUsers(): Promise<AppUser[]> {
  const snap = await getDocs(collection(db, USERS));
  return snap.docs.map((d) => d.data() as AppUser);
}

export async function getUserById(id: string): Promise<AppUser | null> {
  const snap = await getDoc(doc(db, USERS, id));
  return snap.exists() ? (snap.data() as AppUser) : null;
}

export async function createUser(user: AppUser): Promise<void> {
  await setDoc(doc(db, USERS, user.id), user);
}

export async function updateTrainee(id: string, data: Partial<Trainee>): Promise<void> {
  await updateDoc(doc(db, USERS, id), data as Record<string, unknown>);
}

export async function linkTraineeToTrainer(
  traineeId: string,
  trainerId: string
): Promise<void> {
  await updateDoc(doc(db, USERS, traineeId), { trainerId });
  const trainerSnap = await getDoc(doc(db, USERS, trainerId));
  if (trainerSnap.exists()) {
    const trainer = trainerSnap.data() as Trainer;
    const traineeIds = Array.from(new Set([...trainer.traineeIds, traineeId]));
    await updateDoc(doc(db, USERS, trainerId), { traineeIds });
  }
}
