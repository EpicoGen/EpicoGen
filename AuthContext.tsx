import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile as updateFirebaseAuthProfile,
  type User,
} from 'firebase/auth';
import { auth, googleProvider, testFirestoreConnection } from '../lib/firebase';
import {
  ensureUserProfile,
  getUserSettings,
  saveUserSettings,
  updateUserProfile,
} from '../lib/firestoreService';
import type { UserProfile, UserSettings } from '../types/epicogen';

interface AuthContextValue {
  user: User | null;
  profile: UserProfile | null;
  settings: UserSettings | null;
  authReady: boolean;
  loadingData: boolean;
  dataError: string | null;
  signInWithGoogle: () => Promise<void>;
  signInWithEmail: (email: string, password: string) => Promise<void>;
  signUpWithEmail: (displayName: string, email: string, password: string) => Promise<void>;
  sendResetEmail: (email: string) => Promise<void>;
  logout: () => Promise<void>;
  getIdToken: () => Promise<string | null>;
  refreshProfile: () => Promise<void>;
  updateProfileData: (updates: { displayName: string; channelName: string; photoURL?: string }) => Promise<void>;
  updateSettingsData: (updates: Omit<UserSettings, 'userId' | 'updatedAt'>) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [settings, setSettings] = useState<UserSettings | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [loadingData, setLoadingData] = useState(false);
  const [dataError, setDataError] = useState<string | null>(null);

  useEffect(() => {
    void testFirestoreConnection();
  }, []);

  const loadUserRecords = useCallback(async (firebaseUser: User) => {
    setLoadingData(true);
    setDataError(null);
    try {
      const [loadedProfile, loadedSettings] = await Promise.all([
        ensureUserProfile({
          uid: firebaseUser.uid,
          displayName: firebaseUser.displayName,
          email: firebaseUser.email,
          photoURL: firebaseUser.photoURL,
        }),
        getUserSettings(firebaseUser.uid),
      ]);
      setProfile(loadedProfile);
      setSettings(loadedSettings);
    } catch (err) {
      setDataError(
        err instanceof Error
          ? 'Could not load your account profile right now. Check your connection and refresh.'
          : 'Unexpected account loading error.',
      );
    } finally {
      setLoadingData(false);
    }
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setAuthReady(true);
      if (firebaseUser) {
        void loadUserRecords(firebaseUser);
      } else {
        setProfile(null);
        setSettings(null);
        setDataError(null);
      }
    });
    return unsubscribe;
  }, [loadUserRecords]);

  const signInWithGoogle = useCallback(async () => {
    await signInWithPopup(auth, googleProvider);
  }, []);

  const signInWithEmail = useCallback(async (email: string, password: string) => {
    await signInWithEmailAndPassword(auth, email.trim(), password);
  }, []);

  const signUpWithEmail = useCallback(
    async (displayName: string, email: string, password: string) => {
      const credential = await createUserWithEmailAndPassword(auth, email.trim(), password);
      await updateFirebaseAuthProfile(credential.user, {
        displayName: displayName.trim().slice(0, 80),
      });
      await ensureUserProfile({
        uid: credential.user.uid,
        displayName: displayName.trim().slice(0, 80),
        email: credential.user.email,
        photoURL: credential.user.photoURL,
      });
      await loadUserRecords(credential.user);
    },
    [loadUserRecords],
  );

  const sendResetEmail = useCallback(async (email: string) => {
    await sendPasswordResetEmail(auth, email.trim());
  }, []);

  const logout = useCallback(async () => {
    await signOut(auth);
  }, []);

  const getIdToken = useCallback(async (): Promise<string | null> => {
    if (!auth.currentUser) return null;
    return auth.currentUser.getIdToken();
  }, []);

  const refreshProfile = useCallback(async () => {
    if (auth.currentUser) {
      await loadUserRecords(auth.currentUser);
    }
  }, [loadUserRecords]);

  const updateProfileData = useCallback(
    async (updates: { displayName: string; channelName: string; photoURL?: string }) => {
      if (!auth.currentUser) throw new Error('You must be signed in to update your profile.');
      await updateUserProfile(auth.currentUser.uid, updates);
      await updateFirebaseAuthProfile(auth.currentUser, {
        displayName: updates.displayName.trim().slice(0, 80),
        ...(updates.photoURL && updates.photoURL.startsWith('https://')
          ? { photoURL: updates.photoURL.trim().slice(0, 500) }
          : {}),
      });
      setProfile((prev) =>
        prev
          ? {
              ...prev,
              displayName: updates.displayName.trim().slice(0, 80),
              channelName: updates.channelName.trim().slice(0, 80),
              ...(typeof updates.photoURL === 'string' &&
              (updates.photoURL === '' || updates.photoURL.startsWith('https://'))
                ? { photoURL: updates.photoURL.trim().slice(0, 500) }
                : {}),
              updatedAt: new Date(),
            }
          : prev,
      );
    },
    [],
  );

  const updateSettingsData = useCallback(
    async (updates: Omit<UserSettings, 'userId' | 'updatedAt'>) => {
      if (!auth.currentUser) throw new Error('You must be signed in to save settings.');
      await saveUserSettings(auth.currentUser.uid, updates);
      setSettings({
        userId: auth.currentUser.uid,
        ...updates,
        updatedAt: new Date(),
      });
    },
    [],
  );

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      profile,
      settings,
      authReady,
      loadingData,
      dataError,
      signInWithGoogle,
      signInWithEmail,
      signUpWithEmail,
      sendResetEmail,
      logout,
      getIdToken,
      refreshProfile,
      updateProfileData,
      updateSettingsData,
    }),
    [
      user,
      profile,
      settings,
      authReady,
      loadingData,
      dataError,
      signInWithGoogle,
      signInWithEmail,
      signUpWithEmail,
      sendResetEmail,
      logout,
      getIdToken,
      refreshProfile,
      updateProfileData,
      updateSettingsData,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
