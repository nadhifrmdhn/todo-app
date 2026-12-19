import { create } from "zustand";

type AuthState = {
  email: string | null;
  signIn: (email: string) => void;
  signOut: () => void;
};

export const useAuthStore = create<AuthState>((set) => ({
  email: null,
  signIn: (email: string) => set({ email }),
  signOut: () => set({ email: null }),
}));