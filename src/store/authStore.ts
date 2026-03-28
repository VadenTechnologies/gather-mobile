/**
 * Authentication Store (Zustand)
 * Manages global auth state for white-label church app
 *
 * White-label model: Each church gets their own app build.
 * The VITE_CHURCH_ID is set at build time, so the app
 * knows which church it belongs to from the start.
 */

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import Parse from '../lib/parse';
import type { User, UserProfile, Church, ChurchBranding } from '../types';

// Church ID is configured at build time for each church's app
export const CHURCH_ID = import.meta.env.VITE_CHURCH_ID;

// Options for signup with PCO linking
interface SignupOptions {
  firstName?: string;
  lastName?: string;
  pcoPersonId?: string;
}

interface AuthState {
  user: User | null;
  profile: UserProfile | null;
  church: Church | null;
  branding: ChurchBranding | null;
  isLoading: boolean;
  isInitialized: boolean;
  initError: string | null;

  // Computed
  isAuthenticated: boolean;

  // Actions
  setLoading: (loading: boolean) => void;
  initialize: () => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  signup: (email: string, password: string, displayName: string, options?: SignupOptions) => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      profile: null,
      church: null,
      branding: null,
      isLoading: true,
      isInitialized: false,
      initError: null,

      get isAuthenticated() {
        return !!get().user;
      },

      setLoading: (isLoading) => set({ isLoading }),

      // Initialize: Load THIS church's info (from build-time config)
      initialize: async () => {
        try {
          set({ isLoading: true, initError: null });

          if (!CHURCH_ID) {
            throw new Error('VITE_CHURCH_ID is not configured');
          }

          // Always load the church info first (this is OUR church)
          const churchResult = await Parse.Cloud.run('getChurchInfo', {
            churchId: CHURCH_ID
          });

          // Include pcoEnabled in branding for signup flow
          const branding = churchResult.branding || {};
          branding.pcoEnabled = churchResult.pcoEnabled || false;

          set({
            church: churchResult.church,
            branding: branding,
          });

          // Then check if user is logged in
          const currentUser = Parse.User.current();
          if (currentUser) {
            await get().refreshUser();
          } else {
            set({ user: null, profile: null });
          }
        } catch (error) {
          console.error('Failed to initialize:', error);
          const message = error instanceof Error ? error.message : 'Failed to load church';
          set({ initError: message });
        } finally {
          set({ isLoading: false, isInitialized: true });
        }
      },

      // Login to THIS church
      login: async (email: string, password: string) => {
        try {
          set({ isLoading: true });

          const user = await Parse.User.logIn(email, password);
          const result = await Parse.Cloud.run('getCurrentUser');

          // Verify user belongs to this church
          if (result.church?.id !== CHURCH_ID) {
            await Parse.User.logOut();
            throw new Error('This account is not associated with this church');
          }

          set({
            user: {
              id: user.id || '',
              email: user.get('email'),
              emailVerified: user.get('emailVerified') || false,
            },
            profile: result.profile,
            isLoading: false,
          });
        } catch (error: unknown) {
          set({ isLoading: false });
          const message = error instanceof Error ? error.message : 'Login failed';
          throw new Error(message);
        }
      },

      // Signup for THIS church
      signup: async (
        email: string,
        password: string,
        displayName: string,
        options?: { firstName?: string; lastName?: string; pcoPersonId?: string }
      ) => {
        try {
          set({ isLoading: true });

          // Sign up and automatically join this church
          const result = await Parse.Cloud.run('signupUser', {
            email,
            password,
            displayName,
            firstName: options?.firstName,
            lastName: options?.lastName,
            pcoPersonId: options?.pcoPersonId,
            churchId: CHURCH_ID,
          });

          await Parse.User.logIn(email, password);

          set({
            user: {
              id: result.user.id,
              email: result.user.email,
              emailVerified: result.user.emailVerified,
            },
            profile: {
              id: result.profile.id,
              displayName: displayName || result.profile.displayName,
              photoUrl: result.profile.photoUrl || null,
              role: null,
              status: result.profile.status,
            },
            isLoading: false,
          });
        } catch (error: unknown) {
          set({ isLoading: false });
          const message = error instanceof Error ? error.message : 'Signup failed';
          throw new Error(message);
        }
      },

      logout: async () => {
        try {
          await Parse.User.logOut();
          // Keep church/branding (it's our app), just clear user
          set({ user: null, profile: null });
        } catch (error) {
          console.error('Logout failed:', error);
        }
      },

      refreshUser: async () => {
        try {
          const result = await Parse.Cloud.run('getCurrentUser');
          const currentUser = Parse.User.current();

          if (currentUser) {
            set({
              user: {
                id: currentUser.id || '',
                email: currentUser.get('email'),
                emailVerified: currentUser.get('emailVerified') || false,
              },
              profile: result.profile,
            });
          }
        } catch (error) {
          console.error('Failed to refresh user:', error);
          throw error;
        }
      },
    }),
    {
      name: 'gather-app-auth',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        user: state.user,
        profile: state.profile,
        // Don't persist church/branding - always fetch fresh on init
      }),
    }
  )
);

