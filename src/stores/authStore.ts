import { create } from 'zustand';
import { subscribeWithSelector } from 'zustand/middleware';
import { onAuthStateChange, getCurrentUser, logoutUser } from '@/lib/firebase';
import { db } from '@/lib/supabase';
import type { User } from '@/types';

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
}

interface AuthActions {
  setUser: (user: User | null) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  logout: () => Promise<void>;
  initialize: () => void;
}

type AuthStore = AuthState & AuthActions;

export const useAuthStore = create<AuthStore>()(
  subscribeWithSelector((set, get) => ({
    // Initial state
    user: null,
    isAuthenticated: false,
    isLoading: true,
    error: null,

    // Actions
    setUser: (user: User | null) => {
      set({
        user,
        isAuthenticated: !!user,
        error: null,
      });
    },

    setLoading: (loading: boolean) => {
      set({ isLoading: loading });
    },

    setError: (error: string | null) => {
      set({ error });
    },

    logout: async () => {
      try {
        set({ isLoading: true });
        await logoutUser();
        set({
          user: null,
          isAuthenticated: false,
          error: null,
        });
      } catch (error: any) {
        set({ error: error.message });
      } finally {
        set({ isLoading: false });
      }
    },

    initialize: () => {
      const unsubscribe = onAuthStateChange(async (firebaseUser) => {
        try {
          set({ isLoading: true });
          
          if (firebaseUser) {
            // Get user data from Supabase
            const userData = await db.users.getByFirebaseUid(firebaseUser.uid);
            
            if (userData) {
              set({
                user: userData,
                isAuthenticated: true,
                error: null,
              });
            } else {
              // User exists in Firebase but not in Supabase
              // This could happen if registration was incomplete
              set({
                user: null,
                isAuthenticated: false,
                error: 'User profile not found. Please contact support.',
              });
            }
          } else {
            // No user signed in
            set({
              user: null,
              isAuthenticated: false,
              error: null,
            });
          }
        } catch (error: any) {
          console.error('Auth initialization error:', error);
          set({
            user: null,
            isAuthenticated: false,
            error: error.message,
          });
        } finally {
          set({ isLoading: false });
        }
      });

      // Return cleanup function
      return unsubscribe;
    },
  }))
);

// Initialize auth state when store is created
if (typeof window !== 'undefined') {
  const unsubscribe = useAuthStore.getState().initialize();
  
  // Cleanup on page unload
  window.addEventListener('beforeunload', () => {
    unsubscribe();
  });
}
