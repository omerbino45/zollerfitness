import {
  collection,
  doc,
  getDocs,
  setDoc,
  deleteDoc,
  query,
  where,
} from 'firebase/firestore';
import { db } from './firebase';
import type { ExerciseLibraryItem } from '../types';

const EXERCISES = 'exerciseLibrary';

export async function getCustomExercises(trainerId: string): Promise<ExerciseLibraryItem[]> {
  const q = query(collection(db, EXERCISES), where('trainerId', '==', trainerId));
  const snap = await getDocs(q);
  return snap.docs.map((d) => d.data() as ExerciseLibraryItem);
}

export async function addCustomExercise(item: ExerciseLibraryItem): Promise<void> {
  await setDoc(doc(db, EXERCISES, item.id), item);
}

export async function deleteCustomExercise(id: string): Promise<void> {
  await deleteDoc(doc(db, EXERCISES, id));
}
