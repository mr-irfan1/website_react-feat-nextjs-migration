"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut as firebaseSignOut,
} from "firebase/auth";
import { auth, googleProvider, isFirebaseConfigured } from "@/lib/firebase";
import api from "@/lib/api";

export interface UnifiedUser {
  userId: string;
  uid: string;
  email: string;
  name: string;
  displayName: string | null;
  photoURL: string | null;
  role: "student" | "rnd" | "pr" | "webops" | "master_admin";
}

interface AuthContextValue {
  user: UnifiedUser | null;
  loading: boolean;
  loginWithGoogle: () => Promise<UnifiedUser>;
  loginWithEmail: (email: string, password: string) => Promise<UnifiedUser>;
  login: (email: string, password: string) => Promise<UnifiedUser>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<UnifiedUser | null>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const ALLOWED_EMAIL_DOMAINS = [
  "@study.iitm.ac.in",
  "@ds.study.iitm.ac.in",
  "@es.study.iitm.ac.in",
];

export const isAllowedIITMEmail = (email: string) => {
  const normalized = email.trim().toLowerCase();
  return ALLOWED_EMAIL_DOMAINS.some((domain) => normalized.endsWith(domain));
};

export const isAdminUser = (user: UnifiedUser | null | undefined): boolean => {
  if (!user) return false;
  return ["rnd", "pr", "webops", "master_admin"].includes(user.role);
};

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UnifiedUser | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  const refreshUser = useCallback(async (): Promise<UnifiedUser | null> => {
    try {
      const res = await api.get("/auth/me");
      if (res.data?.user) {
        const u: UnifiedUser = {
          userId: res.data.user.userId || res.data.user.uid,
          uid: res.data.user.uid || res.data.user.userId,
          email: res.data.user.email,
          name: res.data.user.name || res.data.user.displayName || "IITM User",
          displayName:
            res.data.user.displayName || res.data.user.name || "IITM User",
          photoURL: res.data.user.photoURL || null,
          role: res.data.user.role || "student",
        };
        setUser(u);
        return u;
      }
      setUser(null);
      return null;
    } catch {
      setUser(null);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let mounted = true;

    const initAuth = async () => {
      const existingSession = await refreshUser();
      if (existingSession || !isFirebaseConfigured) {
        if (mounted) setLoading(false);
      }
    };

    initAuth();

    if (!isFirebaseConfigured) {
      return () => {
        mounted = false;
      };
    }

    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (!mounted) return;
      if (firebaseUser && firebaseUser.email) {
        try {
          const idToken = await firebaseUser.getIdToken();
          const res = await api.post("/auth/login", {
            idToken,
            uid: firebaseUser.uid,
            email: firebaseUser.email,
            name: firebaseUser.displayName,
            photoURL: firebaseUser.photoURL,
          });
          if (mounted && res.data?.user) {
            setUser(res.data.user);
          }
        } catch {
          // If backend rejects (e.g. non-IITM domain and not admin), sign out of Firebase
        } finally {
          if (mounted) setLoading(false);
        }
      } else {
        if (mounted) setLoading(false);
      }
    });

    return () => {
      mounted = false;
      unsubscribe();
    };
  }, [refreshUser]);

  const loginWithGoogle = async (): Promise<UnifiedUser> => {
    const result = await signInWithPopup(auth, googleProvider);
    const firebaseUser = result.user;

    if (!firebaseUser.email) {
      await firebaseSignOut(auth);
      throw new Error("Unable to verify your Google account email.");
    }

    if (!firebaseUser.emailVerified) {
      await firebaseSignOut(auth);
      throw new Error("Your Google email must be verified.");
    }

    const idToken = await firebaseUser.getIdToken();
    try {
      const res = await api.post("/auth/login", {
        idToken,
        uid: firebaseUser.uid,
        email: firebaseUser.email,
        name: firebaseUser.displayName,
        photoURL: firebaseUser.photoURL,
      });
      const syncedUser: UnifiedUser = res.data.user;
      setUser(syncedUser);
      return syncedUser;
    } catch (err: unknown) {
      await firebaseSignOut(auth);
      const axiosMsg = (
        err as { response?: { data?: { message?: string } } }
      )?.response?.data?.message;
      throw new Error(
        axiosMsg ||
          "Only IIT Madras student email accounts (@study.iitm.ac.in, @ds.study.iitm.ac.in, @es.study.iitm.ac.in) or authorized Admin accounts are allowed."
      );
    }
  };

  const loginWithEmail = async (
    email: string,
    password: string
  ): Promise<UnifiedUser> => {
    const normalizedEmail = email.trim().toLowerCase();

    // 1. Try Firebase Email/Password authentication first if Firebase is configured
    if (isFirebaseConfigured) {
      try {
        const credential = await signInWithEmailAndPassword(
          auth,
          normalizedEmail,
          password
        );
        const idToken = await credential.user.getIdToken();
        const res = await api.post("/auth/login", {
          idToken,
          uid: credential.user.uid,
          email: credential.user.email,
          name: credential.user.displayName,
          photoURL: credential.user.photoURL,
        });
        const syncedUser: UnifiedUser = res.data.user;
        setUser(syncedUser);
        return syncedUser;
      } catch {
        // Fall through to MongoDB credential check (e.g. seeded admin accounts)
      }
    }

    // 2. Authenticate directly against MongoDB user record
    const res = await api.post("/auth/login", {
      email: normalizedEmail,
      password,
    });
    const loggedInUser: UnifiedUser = res.data.user;
    setUser(loggedInUser);
    return loggedInUser;
  };

  const logout = async () => {
    try {
      if (isFirebaseConfigured) {
        await firebaseSignOut(auth).catch(() => {});
      }
      await api.post("/auth/logout");
    } finally {
      setUser(null);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        loginWithGoogle,
        loginWithEmail,
        login: loginWithEmail,
        logout,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return ctx;
}
