import { create } from 'zustand';
import type { AppUser } from '../types';

interface UserState {
  currentUser: AppUser | null;
  setCurrentUser: (user: AppUser | null) => void;
}

export const useUserStore = create<UserState>((set) => ({
  currentUser: null,
  setCurrentUser: (user) => set({ currentUser: user }),
}));
