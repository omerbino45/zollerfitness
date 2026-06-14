import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { AppUser } from '../types';

interface UserState {
  currentUser: AppUser | null;
  setCurrentUser: (user: AppUser | null) => void;
}

export const useUserStore = create<UserState>()(
  persist(
    (set) => ({
      currentUser: null,
      setCurrentUser: (user) => set({ currentUser: user }),
    }),
    { name: 'zoller-user' }
  )
);
